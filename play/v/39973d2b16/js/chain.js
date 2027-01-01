// Minimal, dependency-free chain layer for Coffee Fortune on Base.
// Reads and simulations go to public RPCs; only signed writes go to the connected wallet.
(function () {
  const CFG = {
    chainId: 8453,
    chainHex: "0x2105",
    // Public Base RPCs that answer browser CORS preflights and serve the heavy tokenURI eth_call
    // (checked 2027-01-01). base.llamarpc.com (Cloudflare challenge) and 1rpc.io/base (403) are left
    // out. Keep this list in sync with connect-src in vercel.json (tools/build_site.py checks it).
    rpcs: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://base.drpc.org", "https://base-mainnet.public.blastapi.io", "https://base.gateway.tenderly.co"],
    fortune: "0xc0ffEe601F421CE96ec0741AA7E5A58095EB91F8",
    renderer: "0x9960e796f7778c0f44b911af88e38a8ca733bef2",
    tipJar: "0xc0ffeeEeaE47866a44753AB1c6eAcd66d7c00000",
    multicall: "0xcA11bde05977b3631167028862bE2a173976CA11",
    explorer: "https://basescan.org",
    heavyGas: "0x5f5e100",
  };
  // Allow a local fork for testing: ?rpc=http://127.0.0.1:8545
  try {
    const q = new URLSearchParams(location.search).get("rpc");
    if (q && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(q)) CFG.rpcs = [q];
  } catch (e) {}

  const SEL = {
    PRICE: "0x8d859f3e", MAX_PAID: "0xf4c651c2", paidMinted: "0x2806b8fb", totalDrawn: "0x243c2501",
    totalSupply: "0x18160ddd", legendId: "0x32cfea0c", swapFee: "0x54cf2aeb", swapCount: "0x2eff0d9e",
    lastDrawAt: "0xb28fe206", priceFor: "0xf12a7add", balanceOf: "0x70a08231", ownerOf: "0x6352211e",
    collectionOf: "0x3e94c904", cardData: "0xfea9d911", tokenURI: "0xc87b56dd", listingPrice: "0x115bc936",
    owed: "0xdf18e047", swaps: "0xf09c5829", revealable: "0x6df05487",
    draw: "0x0eecae21", reveal: "0xc2ca0ac5", revealMany: "0x7243af58", claimLegend: "0x7d282738",
    list: "0x50fd7367", unlist: "0xbf5a4dd3", buy: "0xd6febde8", withdraw: "0x51cff8d9",
    offerSwap: "0x1d3a566d", acceptSwap: "0x1bf33004", cancelSwap: "0x54d6a2b7",
    aggregate3: "0x82ad56cb",
  };
  const TOPIC = {
    Drawn: "0x11c8b4019de91c411a4563c3f1a6debb06e417f30b786f18dfe77db88d406577",
    Revealed: "0xbbf54509d8da864168cc9a5bcce9b579bfcba626ef328f20cbd162fa10e43010",
  };
  const ERR = {
    "0xe86f59ea": "TooSoon", "0xa4420a95": "Soulbound", "0xd99123cb": "TipFailed", "0x7d9c5def": "NoCard",
    "0xd92e233d": "ZeroAddress", "0xa5cc3e35": "Underpaid", "0x52df9fe5": "SoldOut", "0x10e2455d": "LegendTaken",
    "0x08ebdfc7": "DeckIncomplete", "0x30cd7471": "NotOwner", "0x69d49fb0": "NotTradable", "0x665c1c57": "NotListed",
    "0x43a8b010": "PriceMismatch", "0x4dfba023": "ZeroPrice", "0xa5ae8c21": "OwnCard", "0x3b1ab104": "PayoutFailed",
    "0x797dba54": "NothingOwed", "0xa89ac151": "AlreadyRevealed", "0x2a35a324": "TooEarly", "0xb2c9bc88": "NotRevealed",
    "0xc84be135": "NoSwap", "0x69f4009d": "StaleSwap", "0xab8333a5": "WrongFee", "0x7e273289": "NonexistentToken",
  };

  // ---------------------------------------------------------------- ABI helpers
  const strip = (h) => (h.startsWith("0x") ? h.slice(2) : h);
  const word = (v) => BigInt(v).toString(16).padStart(64, "0");
  const addrWord = (a) => strip(a).toLowerCase().padStart(64, "0");
  const enc = (sel, ...words) => sel + words.join("");
  const encUintArray = (sel, arr) => sel + word(32) + word(arr.length) + arr.map(word).join("");
  function words(hex) { const h = strip(hex); const out = []; for (let i = 0; i < h.length; i += 64) out.push(h.slice(i, i + 64)); return out; }
  const u = (w) => BigInt("0x" + (w || "0"));
  const n = (w) => Number(u(w));
  const addrOf = (w) => "0x" + w.slice(24);
  function decUintArray(hex) { const w = words(hex); const off = n(w[0]) / 32; const len = n(w[off]); return w.slice(off + 1, off + 1 + len).map(u); }
  function decString(hex) {
    const h = strip(hex); const off = Number(BigInt("0x" + h.slice(0, 64))) * 2;
    const len = Number(BigInt("0x" + h.slice(off, off + 64)));
    const bytes = new Uint8Array(len); const start = off + 64;
    for (let i = 0; i < len; i++) bytes[i] = parseInt(h.substr(start + i * 2, 2), 16);
    return new TextDecoder().decode(bytes);
  }
  function decCard(hex) {
    const w = words(hex);
    return { arcana: n(w[0]), reversed: n(w[1]) === 1, cup: n(w[2]), drawnAt: n(w[3]), free: n(w[4]) === 1, revealed: n(w[5]) === 1, commitBlock: n(w[6]) };
  }
  function decSwap(hex) {
    const w = words(hex);
    return { maker: addrOf(w[0]), give: u(w[1]), want: u(w[2]), giveMoves: u(w[3]), taker: addrOf(w[4]), wantMoves: u(w[5]) };
  }

  // ---------------------------------------------------------------- RPC
  // Reads rotate through the public RPCs: an endpoint that rate-limits (HTTP 429, or JSON-RPC "request limit reached" with
  // HTTP 200), errors or times out is cooled down with exponential backoff and the next one is tried.
  // A real revert is never retried. NET.busy tells the UI when reads are struggling.
  const EP = CFG.rpcs.map((url) => ({ url, until: 0, fails: 0 }));
  const NET = { busy: false, subs: [], on(f) { this.subs.push(f); } };
  let busyT = null, reqId = 1, rr = 0;
  function setBusy(b) {
    if (b) { clearTimeout(busyT); busyT = null; if (!NET.busy) { NET.busy = true; NET.subs.forEach((f) => f(true)); } }
    else if (NET.busy && !busyT) busyT = setTimeout(() => { busyT = null; NET.busy = false; NET.subs.forEach((f) => f(false)); }, 600);
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const TRANSIENT = /limit|rate|too many|capacity|timeout|timed out|unavailable|overload|busy|try again|temporar|header not found|internal error|bad gateway|upstream|no response|failed to fetch|network/i;
  function isRevert(e) {
    if (!e) return false;
    if (e.code === 3) return true;
    const m = String(e.message || "") + " " + (typeof e.data === "string" ? e.data : (e.data && e.data.message) || "");
    return /revert/i.test(m) || (typeof e.data === "string" && /^0x[0-9a-f]{8}/i.test(e.data)) || (e.data && typeof e.data.data === "string" && /^0x[0-9a-f]{8}/i.test(e.data.data));
  }
  // A JSON-RPC error that another node may not give (rate limit, overload) vs one every node gives.
  const transientRpc = (err) => [-32005, -32011, -32016, -32603, -32097, 429].includes(err.code) || TRANSIENT.test(err.message || "");
  function pickEndpoint() {
    const t = Date.now();
    for (let i = 0; i < EP.length; i++) { const ep = EP[(rr + i) % EP.length]; if (ep.until <= t) { rr = (rr + i) % EP.length; return ep; } }
    return EP.slice().sort((a, b) => a.until - b.until)[0];
  }
  async function post(ep, method, params) {
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    const to = setTimeout(() => ac && ac.abort(), method === "eth_call" ? 20000 : 10000);
    try {
      const r = await fetch(ep.url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: reqId++, method, params }), signal: ac ? ac.signal : undefined, credentials: "omit" });
      if (!r.ok) { const e = new Error("rpc http " + r.status); e.transient = true; e.retryAfter = parseFloat(r.headers.get("retry-after")) || 0; throw e; }
      const j = await r.json();
      if (j.error) {
        const e = new Error(j.error.message || "rpc error"); e.code = j.error.code; e.data = j.error.data;
        e.transient = !isRevert(e) && transientRpc(e); e.rpc = !e.transient; throw e;
      }
      return j.result;
    } catch (e) {
      if (!e.rpc) e.transient = true; // network error, CORS failure, abort/timeout, bad JSON
      throw e;
    } finally { clearTimeout(to); }
  }
  async function publicRpc(method, params) {
    let last;
    for (let a = 0; a < 8; a++) {
      const ep = pickEndpoint();
      const wait = ep.until - Date.now();
      if (wait > 0) await sleep(Math.min(wait, 4000));
      try { const res = await post(ep, method, params); ep.fails = 0; ep.until = 0; setBusy(false); return res; }
      catch (e) {
        last = e;
        if (!e.transient) throw e; // a real revert or a hard error: every node would say the same
        ep.fails++;
        ep.until = Date.now() + Math.max((e.retryAfter || 0) * 1000, Math.min(30000, 1000 * 2 ** ep.fails));
        rr = (rr + 1) % EP.length;
        if (a >= 1) setBusy(true);
        await sleep(Math.min(4000, 200 * 2 ** a) + Math.random() * 200);
      }
    }
    setBusy(true);
    throw last;
  }
  // Every eth_call and eth_estimateGas goes to the public RPCs, never to the wallet: wallets (Brave
  // Wallet on Android among them) add `from` = the user and a fee to eth_call, cap its gas, and word
  // node errors their own way, so a heavy view call (the 100M-gas multicall, tokenURI) from a wallet
  // with little ETH comes back as "EVM error OutOfFunds / out of gas". The wallet is only asked for
  // a few light reads, and only as a last resort when every public RPC is struggling; its errors are
  // swallowed there (the public error is the one reported).
  const WALLET_FALLBACK = new Set(["eth_blockNumber", "eth_getTransactionReceipt", "eth_getBalance", "eth_getBlockByNumber"]);
  async function rpc(method, params) {
    try { return await publicRpc(method, params); }
    catch (e) {
      if (!e.transient || !WALLET_FALLBACK.has(method) || !(W.provider && W.account && W.chainId === CFG.chainId)) throw e;
      try { const r = await W.provider.request({ method, params }); setBusy(false); return r; } catch (we) { throw e; }
    }
  }
  const call = (data, to = CFG.fortune, heavy = false) => rpc("eth_call", [heavy ? { to, data, gas: CFG.heavyGas } : { to, data }, "latest"]);

  // Multicall3.aggregate3 with allowFailure=true: [{to,data}] -> [hex|null]
  async function multi(calls) {
    const out = [];
    for (let i = 0; i < calls.length; i += 300) out.push(...(await multiChunk(calls.slice(i, i + 300))));
    return out;
  }
  async function multiChunk(calls) {
    if (!calls.length) return [];
    const heads = []; const tails = []; let off = calls.length * 32;
    for (const c of calls) {
      const d = strip(c.data); const len = d.length / 2; const padded = d.padEnd(Math.ceil(len / 32) * 64, "0");
      const t = addrWord(c.to || CFG.fortune) + word(1) + word(96) + word(len) + padded;
      heads.push(word(off)); tails.push(t); off += t.length / 2;
    }
    const data = SEL.aggregate3 + word(32) + word(calls.length) + heads.join("") + tails.join("");
    const res = strip(await rpc("eth_call", [{ to: CFG.multicall, data: "0x" + strip(data), gas: CFG.heavyGas }, "latest"]));
    const W = (i) => res.slice(i * 2, i * 2 + 64);
    const arr = Number(BigInt("0x" + W(0)));
    const len = Number(BigInt("0x" + W(arr)));
    const base = arr + 32; const results = [];
    for (let i = 0; i < len; i++) {
      const tOff = base + Number(BigInt("0x" + W(base + i * 32)));
      const ok = BigInt("0x" + W(tOff)) === 1n;
      const bOff = tOff + Number(BigInt("0x" + W(tOff + 32)));
      const bLen = Number(BigInt("0x" + W(bOff)));
      results.push(ok ? "0x" + res.slice((bOff + 32) * 2, (bOff + 32 + bLen) * 2) : null);
    }
    return results;
  }

  // ---------------------------------------------------------------- reads
  const R = {
    async stats() {
      const [price, td, pm, ts, lg, sf, sc, blk] = await multi([
        { data: SEL.PRICE }, { data: SEL.totalDrawn }, { data: SEL.paidMinted }, { data: SEL.totalSupply },
        { data: SEL.legendId }, { data: SEL.swapFee }, { data: SEL.swapCount },
      ]).then(async (r) => [...r, await rpc("eth_getBlockByNumber", ["latest", false])]);
      return { blockTs: Number(blk.timestamp), price: u(strip(price)), totalDrawn: n(strip(td)), paidMinted: n(strip(pm)), totalSupply: n(strip(ts)), legendId: n(strip(lg)), swapFee: u(strip(sf)), swapCount: n(strip(sc)), block: Number(blk.number) };
    },
    async wallet(addr) {
      const [last, price, ids, owed] = await multi([
        { data: enc(SEL.lastDrawAt, addrWord(addr)) }, { data: enc(SEL.priceFor, addrWord(addr)) },
        { data: enc(SEL.collectionOf, addrWord(addr)) }, { data: enc(SEL.owed, addrWord(addr)) },
      ]);
      return { lastDrawAt: n(strip(last)), price: u(strip(price)), ids: decUintArray(ids).map(Number), owed: u(strip(owed)) };
    },
    async cards(ids) {
      if (!ids.length) return [];
      const calls = [];
      for (const id of ids) { calls.push({ data: enc(SEL.cardData, word(id)) }, { data: enc(SEL.ownerOf, word(id)) }, { data: enc(SEL.listingPrice, word(id)) }); }
      const r = await multi(calls);
      return ids.map((id, i) => {
        const cd = r[i * 3], ow = r[i * 3 + 1], lp = r[i * 3 + 2];
        if (!cd) return null;
        return { id, ...decCard(cd), owner: ow ? addrOf(words(ow)[0]).toLowerCase() : null, listing: lp ? u(strip(lp)) : 0n };
      }).filter(Boolean);
    },
    async revealable(id) { return n(strip(await call(enc(SEL.revealable, word(id))))) === 1; },
    async tokenURI(id) {
      const s = decString(await call(enc(SEL.tokenURI, word(id)), CFG.fortune, true));
      if (!/^data:application\/json;base64,/.test(s)) throw new Error("bad tokenURI");
      const json = JSON.parse(b64utf8(s.split(",")[1]));
      // The art is only ever shown through <img src="data:image/svg+xml...">: an <img> never runs
      // scripts or loads anything an SVG may contain, so on-chain markup can't touch the page.
      if (typeof json.image !== "string" || !/^data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+$/.test(json.image)) throw new Error("bad image");
      return { image: json.image };
    },
    async swaps(count) {
      if (!count) return [];
      const ids = []; for (let i = 1; i <= count; i++) ids.push(i);
      const r = await multi(ids.map((i) => ({ data: enc(SEL.swaps, word(i)) })));
      return ids.map((id, i) => (r[i] ? { id, ...decSwap(r[i]) } : null)).filter((s) => s && /[1-9a-f]/.test(s.maker.slice(2)));
    },
    async receipt(h) { return rpc("eth_getTransactionReceipt", [h]); },
    async balance(a) { return BigInt(await rpc("eth_getBalance", [a, "latest"])); },
    async block() { return Number(await rpc("eth_blockNumber", [])); },
  };
  function b64utf8(b64) { const bin = atob(b64); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }

  // ---------------------------------------------------------------- tx data
  const TX = {
    draw: () => SEL.draw,
    reveal: (id) => enc(SEL.reveal, word(id)),
    revealMany: (ids) => encUintArray(SEL.revealMany, ids),
    claimLegend: () => SEL.claimLegend,
    list: (id, wei) => enc(SEL.list, word(id), word(wei)),
    unlist: (id) => enc(SEL.unlist, word(id)),
    buy: (id, wei) => enc(SEL.buy, word(id), word(wei)),
    withdraw: (to) => enc(SEL.withdraw, addrWord(to)),
    offerSwap: (give, want) => enc(SEL.offerSwap, word(give), word(want)),
    acceptSwap: (sid) => enc(SEL.acceptSwap, word(sid)),
    cancelSwap: (sid) => enc(SEL.cancelSwap, word(sid)),
  };

  // Decode a custom error from any wallet/RPC error shape.
  function errorName(e) {
    const seen = new Set();
    const scan = (x, depth) => {
      if (!x || depth > 5 || seen.has(x)) return null;
      if (typeof x === "string") { const m = x.match(/0x[0-9a-fA-F]{8}/g); if (m) for (const s of m) if (ERR[s.toLowerCase()]) return { name: ERR[s.toLowerCase()], data: x }; return null; }
      if (typeof x === "object") { seen.add(x); for (const k of ["data", "error", "cause", "message", "originalError", "info"]) { const r = scan(x[k], depth + 1); if (r) return r; } }
      return null;
    };
    const r = scan(e, 0);
    if (r) {
      const m = r.data.match(new RegExp(Object.keys(ERR).find((k) => ERR[k] === r.name) + "([0-9a-fA-F]{64})?", "i"));
      r.arg = m && m[1] ? BigInt("0x" + m[1]) : null;
    }
    return r;
  }

  // ---------------------------------------------------------------- wallets (EIP-6963 + fallback)
  const W = { providers: [], provider: null, account: null, info: null, chainId: null, listeners: [] };
  window.addEventListener("eip6963:announceProvider", (ev) => {
    const d = ev.detail; if (!d || !d.provider || !d.info) return;
    if (!W.providers.find((p) => p.info.uuid === d.info.uuid)) { W.providers.push(d); W.listeners.forEach((f) => f()); }
  });
  function discover() { try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch (e) {} }
  discover();
  // Inside a Farcaster client the host's wallet (sdk.wallet.getEthereumProvider(), see fc.js) is the
  // only one offered; everywhere else: EIP-6963 wallets, then window.ethereum.
  const FC_INFO = { uuid: "farcaster", name: "Farcaster wallet", icon: "", rdns: "xyz.farcaster.miniapp" };
  function allProviders() {
    const fc = window.FAL_FC;
    if (fc && fc.inApp && fc.provider) return [{ info: FC_INFO, provider: fc.provider }];
    const list = W.providers.slice();
    if (!list.length && window.ethereum) {
      const eth = window.ethereum;
      const name = eth.isBraveWallet ? "Brave Wallet" : eth.isCoinbaseWallet ? "Coinbase Wallet" : eth.isMetaMask ? "MetaMask" : "Browser wallet";
      list.push({ info: { uuid: "injected", name, icon: "" }, provider: eth });
    }
    return list;
  }
  async function connect(p) {
    const eth = p.provider;
    const accs = await eth.request({ method: "eth_requestAccounts" });
    W.provider = eth; W.info = p.info; W.account = (accs[0] || "").toLowerCase();
    try { W.chainId = parseInt(await eth.request({ method: "eth_chainId" }), 16) || null; } catch (e) { W.chainId = null; }
    if (eth.on && !eth.__falHooked) {
      eth.__falHooked = true;
      eth.on("accountsChanged", (a) => { W.account = ((a && a[0]) || "").toLowerCase() || null; if (!W.account) { W.provider = null; W.chainId = null; } W.onChange && W.onChange(); });
      eth.on("chainChanged", (c) => { W.chainId = parseInt(c, 16) || null; W.onChange && W.onChange(); });
    }
    try { localStorage.setItem("fal.wallet", p.info.uuid === "injected" ? "injected" : p.info.rdns || p.info.name); } catch (e) {}
    return W.account;
  }
  async function silentReconnect() {
    let pref; try { pref = localStorage.getItem("fal.wallet"); } catch (e) {}
    const fc = window.FAL_FC;
    if (fc && fc.inApp && fc.provider) pref = FC_INFO.rdns; // the host already chose the wallet; eth_accounts asks for nothing
    if (!pref) return null;
    await new Promise((r) => setTimeout(r, 250));
    const p = allProviders().find((x) => (pref === "injected" ? x.info.uuid === "injected" : x.info.rdns === pref || x.info.name === pref)) || allProviders()[0];
    if (!p) return null;
    const accs = await p.provider.request({ method: "eth_accounts" }).catch(() => []);
    if (!accs || !accs.length) return null;
    return connect(p);
  }
  function disconnect() { W.provider = null; W.account = null; W.chainId = null; try { localStorage.removeItem("fal.wallet"); } catch (e) {} }
  async function chainId() { W.chainId = W.provider ? parseInt(await W.provider.request({ method: "eth_chainId" }), 16) : null; return W.chainId; }
  async function ensureBase() {
    if ((await chainId()) === CFG.chainId) return;
    try {
      await W.provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CFG.chainHex }] });
    } catch (e) {
      if (e && (e.code === 4902 || /unrecognized|not added|unknown chain/i.test(e.message || ""))) {
        await W.provider.request({ method: "wallet_addEthereumChain", params: [{ chainId: CFG.chainHex, chainName: "Base", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: ["https://mainnet.base.org"], blockExplorerUrls: ["https://basescan.org"] }] });
      } else throw e;
    }
    if ((await chainId()) !== CFG.chainId) throw new Error("wrong-chain");
  }
  // Only ever called from a user's click. Checks the balance first (a wallet that can't pay the
  // value gets a FUNDS error, no estimate is asked for), then simulates on the public RPCs (clean
  // revert reasons), checks value + gas against the balance, and only then asks the wallet to send.
  const FUNDS_RE = /insufficient funds|out ?of ?funds|lack ?of ?funds|exceeds (the )?balance|gas required exceeds allowance|insufficient balance|not enough (funds|balance|eth)/i;
  function fundsError(need, have) { const e = new Error("funds"); e.code = "FUNDS"; e.need = need; e.have = have; return e; }
  async function send(data, value = 0n) {
    if (!W.provider || !W.account) throw new Error("no-wallet");
    await ensureBase();
    value = BigInt(value);
    const have = await R.balance(W.account).catch(() => null);
    if (have !== null && have < value) throw fundsError(value, have);
    const tx = { from: W.account, to: CFG.fortune, data, value: "0x" + value.toString(16) };
    let gas;
    try { gas = BigInt(await rpc("eth_estimateGas", [tx])); }
    catch (e) { if (FUNDS_RE.test(String(e.message || ""))) throw fundsError(value, have); e.sim = true; throw e; }
    tx.gas = "0x" + ((gas * 13n) / 10n + 10000n).toString(16);
    if (have !== null) {
      const price = await rpc("eth_gasPrice", []).then(BigInt).catch(() => 0n);
      if (have < value + gas * price) throw fundsError(value + gas * price, have);
    }
    return W.provider.request({ method: "eth_sendTransaction", params: [tx] });
  }
  async function wait(hash, onTick) {
    for (let i = 0; i < 180; i++) {
      const r = await R.receipt(hash).catch(() => null);
      if (r) { if (r.status !== "0x1") { const e = new Error("tx-failed"); e.receipt = r; throw e; } return r; }
      onTick && onTick(i);
      await new Promise((res) => setTimeout(res, 1000));
    }
    throw new Error("tx-timeout");
  }
  function drawnIdFrom(receipt) {
    const lg = (receipt.logs || []).find((l) => l.address.toLowerCase() === CFG.fortune.toLowerCase() && l.topics[0] === TOPIC.Drawn);
    return lg ? Number(BigInt(lg.topics[2])) : null;
  }

  // ---------------------------------------------------------------- formatting
  function fmtEth(wei, digits = 6) {
    const s = BigInt(wei).toString().padStart(19, "0");
    let out = s.slice(0, -18) + "." + s.slice(-18, -18 + digits);
    out = out.replace(/0+$/, "").replace(/\.$/, "");
    return out;
  }
  function parseEth(str) {
    const m = String(str).trim().replace(",", ".").match(/^(\d*)(?:\.(\d{0,18}))?$/);
    if (!m || (!m[1] && !m[2])) return null;
    return BigInt(m[1] || "0") * 10n ** 18n + BigInt((m[2] || "").padEnd(18, "0"));
  }
  // Display form only (links keep the full checksummed address): lowercase, first 8 + "…" + last 5.
  const short = (a) => { if (!a) return ""; const s = String(a).toLowerCase(); return s.slice(0, 8) + "…" + s.slice(-5); };

  window.FAL = { FUNDS_RE, CFG, R, TX, W, NET, rpc, multi, send, wait, drawnIdFrom, errorName, allProviders, connect, silentReconnect, disconnect, discover, ensureBase, chainId, fmtEth, parseEth, short };
})();
