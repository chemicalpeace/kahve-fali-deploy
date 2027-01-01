// Coffee Fortune · site logic. No framework, no build.
(function () {
  const { CFG, R, TX, W } = FAL;
  const CARDS = window.FAL_CARDS, I18N = window.FAL_I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // el() takes plain text (textContent). elH() takes markup and is only ever given strings built
  // here from the i18n/meanings files with every interpolated value passed through esc().
  // Nothing read from the chain, a wallet, the URL or an input is ever parsed as HTML.
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const elH = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // assets resolve against this script's own folder, so the page works from any path or versioned folder
  const BASE = ((document.currentScript && document.currentScript.src) || "").replace(/js\/[^/]*$/, "");
  const S = { lang: "en", stats: null, acct: null, chainOk: true, me: null, myCards: [], listings: [], swaps: [], chron: [], busy: false, spread: null };

  // ------------------------------------------------------------ i18n
  function pickLang() {
    // a saved choice is always a manual one (only the EN/TR buttons write fal.lang); otherwise the
    // <head> script already decided by timezone: Turkey (Europe/Istanbul) -> tr, everywhere else -> en
    let l; try { l = localStorage.getItem("fal.lang"); } catch (e) {}
    if (l !== "en" && l !== "tr" && window.FAL_FC_MAYBE) l = "en"; // Farcaster client: English unless chosen
    if (l !== "en" && l !== "tr") l = window.FAL_LANG || (/^(Europe|Asia)\/Istanbul$|^Turkey$/.test((Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || "") ? "tr" : "en");
    return l === "tr" ? "tr" : "en";
  }
  function t(k, v) { let s = (I18N[S.lang] && I18N[S.lang][k]) || (/^err\./.test(k) && I18N[S.lang] && I18N[S.lang]["err.generic"]) || I18N.en[k] || k; if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]); return s; }
  function applyI18n() {
    document.documentElement.lang = S.lang;
    document.title = t("meta.title");
    $$("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n)));
    $$("[data-i18n-html]").forEach((e) => (e.innerHTML = t(e.dataset.i18nHtml)));
    $$(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
    $$("[data-i18n-aria]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.i18nAria)));
    $$("[data-i18n-title]").forEach((e) => e.setAttribute("title", t(e.dataset.i18nTitle)));
    needMeanings();
    renderAll(); if (S.detail && $("#card-modal").open) renderDetail();
  }
  const cardName = (a) => (CARDS[a] ? CARDS[a][S.lang] : "?");
  const orient = (c) => (c.arcana === 21 ? t("card.legend") : c.reversed ? t("card.reversed") : t("card.upright"));
  // ---- meanings (lazy, per language) ----
  const MM = () => (window.FAL_M && window.FAL_M[S.lang]) || null;
  const md = (a) => { const m = MM(); return m ? m[a] : null; };
  function needMeanings() {
    if (MM()) return;
    window.FAL_MEANINGS(S.lang).then(() => { renderReading(); renderSpread(); if (S.detail) renderDetail(); }).catch(() => {});
  }
  const meaning = (c) => { const m = md(c.arcana); return m ? (c.reversed && c.arcana !== 21 ? m.rev[0] : m.up[0]) : ""; };
  // One rich block: keywords, correspondences, symbol, orientation body, Love/Work/Self, reflection, advice.
  function meanBlock(host, arcana, reversed, opts = {}) {
    const m = md(arcana);
    const key = [arcana, !!reversed, S.lang, m ? 1 : 0, opts.mine ? 1 : 0].join(":");
    if (host.dataset.key === key) return; host.dataset.key = key;
    host.innerHTML = "";
    if (!m) { host.appendChild(el("p", "fine mean-wait", t("m.loading"))); needMeanings(); return; }
    const legend = arcana === 21;
    let rev = !!reversed && !legend;
    const kw = el("ul", "kw"); host.appendChild(kw);
    const corr = el("dl", "corr");
    m.corr.forEach(([k, v]) => { const d = el("div"); d.appendChild(el("dt", null, k)); d.appendChild(el("dd", null, v)); corr.appendChild(d); });
    host.appendChild(corr);
    const sym = el("div", "sym"); sym.appendChild(el("p", "eyebrow", t("m.symbol"))); sym.appendChild(el("p", null, m.sym)); host.appendChild(sym);
    let tabs = null;
    if (!legend) {
      tabs = el("div", "otabs"); tabs.setAttribute("role", "tablist");
      [false, true].forEach((r) => {
        const b = elH("button", "otab", esc(t(r ? "m.reversed" : "m.upright")) + (r === !!reversed && opts.mine ? `<small>${esc(t("m.yours"))}</small>` : ""));
        b.type = "button"; b.setAttribute("role", "tab"); b.dataset.r = r ? "1" : "0";
        b.addEventListener("click", () => { rev = r; paint(); });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);
    }
    const body = el("div", "mbody"); host.appendChild(body);
    const focus = el("div", "focus"); host.appendChild(focus);
    const ftabs = el("div", "ftabs"); ftabs.setAttribute("role", "tablist");
    const fline = el("p", "fline"); fline.setAttribute("role", "tabpanel");
    let fk = "love";
    ["love", "work", "self"].forEach((k) => { const b = el("button", "ftab", t("m." + k)); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.k = k;
      b.addEventListener("click", () => { fk = k; paint(); }); ftabs.appendChild(b); });
    focus.appendChild(ftabs); focus.appendChild(fline);
    const refl = el("figure", "reflect"); host.appendChild(refl);
    const adv = el("p", "advice"); if (!opts.noAdvice) host.appendChild(adv);
    host.appendChild(el("p", "fine mean-disc", t("m.disc")));
    function paint() {
      kw.innerHTML = ""; (rev ? m.kwr : m.kw).forEach((w) => kw.appendChild(el("li", null, w)));
      if (tabs) $$(".otab", tabs).forEach((b) => { const on = (b.dataset.r === "1") === rev; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      body.innerHTML = ""; (rev ? m.rev : m.up).forEach((para) => body.appendChild(el("p", null, para)));
      $$(".ftab", ftabs).forEach((b) => { const on = b.dataset.k === fk; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      fline.textContent = m[fk + (rev ? "R" : "")];
      refl.innerHTML = `<figcaption class="eyebrow">${esc(t("m.reflect"))}</figcaption><blockquote>${esc(m.q)}</blockquote>`;
      adv.innerHTML = `<span class="eyebrow">${esc(t("m.advice"))}</span>${esc(m.adv)}`;
    }
    paint();
  }
  const numLabel = (a) => (CARDS[a] && CARDS[a].num ? CARDS[a].num + " · " : "");

  // ------------------------------------------------------------ toast + errors
  let toastT;
  function toast(msg, err) { const e = $("#toast"); e.textContent = msg; e.className = "toast" + (err ? " err" : ""); e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (e.hidden = true), err ? 6500 : 3800); }
  // Every wallet/RPC error becomes one of our own sentences; the raw text only goes to the console.
  function explain(e) {
    if (!e) return t("err.generic");
    const msg = (() => { try { return String(e.message || "") + " " + JSON.stringify(e.data || e.error || "") ; } catch (x) { return String(e.message || e); } })();
    if (e.code === 4001 || e.code === "ACTION_REJECTED" || /user (rejected|denied|cancel)|rejected the request|cancelled|canceled/i.test(msg)) return t("toast.rejected");
    if (e.code === "FUNDS") return fundsMsg(e.need);
    const n = FAL.errorName(e);
    if (n) { if (n.name === "TooSoon" && n.arg) return t("err.TooSoon") + " (" + fmtLeft(Number(n.arg) * 1000 - now()) + ")"; return t("err." + n.name); }
    if (FAL.FUNDS_RE.test(msg)) return fundsMsg(null);
    if (e.message === "tx-failed") return t("toast.failed");
    if (e.message === "tx-timeout") return t("toast.timeout");
    if (e.message === "wrong-chain" || e.code === 4902 || /chain|network (changed|mismatch)/i.test(msg) && /switch|wrong|unsupported|unrecognized/i.test(msg)) return t("wallet.wrongChain");
    if (e.message === "no-wallet" || e.code === 4100 || e.code === 4900) return t("err.noWallet");
    if (e.code === -32002 || /already pending|request.*pending/i.test(msg)) return t("err.pending");
    if (/out ?of ?gas|gas limit|intrinsic gas|gas too low|exceeds block gas/i.test(msg)) return t("err.gas");
    if (/nonce|replacement|underpriced|already known/i.test(msg)) return t("err.nonce");
    if (/limit|rate|too many|timeout|timed out|fetch|network|unavailable|http|upstream|gateway|-3200[0-9]/i.test(msg) || e.transient) return t("err.network");
    if (/revert|EVM/i.test(msg)) return t("err.sim");
    return t("err.generic");
  }
  // "Not enough ETH": for a draw name the card price, else the amount the wallet asked for
  function fundsMsg(need) {
    if (S.drawing && S.me && S.me.price === 0n) return t("err.fundsFree");
    const p = S.me && S.me.price > 0n ? S.me.price : S.stats ? S.stats.price : null;
    if (S.drawing && p) return t("err.fundsDraw", { p: FAL.fmtEth(p) });
    return need ? t("err.fundsNeed", { p: FAL.fmtEth(need, 7) }) : t("err.funds");
  }
  function fail(e) { console.warn(e); toast(explain(e), true); }
  const rejected = (e) => e && (e.code === 4001 || /user (rejected|denied)|rejected the request/i.test(e.message || ""));

  function fmtLeft(ms) {
    ms = Math.max(0, ms); const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    const p = (n) => String(n).padStart(2, "0");
    return (h ? h + t("time.h") + " " : "") + p(m) + t("time.m") + " " + p(x) + t("time.s");
  }
  const tx = (h) => CFG.explorer + "/tx/" + h;
  const addrUrl = (a) => CFG.explorer + "/address/" + a;

  // ------------------------------------------------------------ card art (tokenURI, cached)
  const svgMem = new Map(); const queue = []; let active = 0;
  const IMG_OK = /^data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+$/;
  // older builds cached raw SVG text under fal.svg.<id>; drop it (the art is re-read as a data URL)
  try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.indexOf("fal.svg.") === 0) localStorage.removeItem(k); } } catch (e) {}
  function artFor(card) {
    const key = card.id + (card.revealed ? "r" : "u");
    if (svgMem.has(key)) return svgMem.get(key);
    const p = new Promise((res, rej) => { queue.push({ card, res, rej }); pump(); });
    svgMem.set(key, p); p.catch(() => svgMem.delete(key));
    return p;
  }
  function pump() {
    while (active < 3 && queue.length) {
      const job = queue.shift(); active++;
      (async () => {
        const { card } = job; const lsKey = "fal.img." + card.id;
        let img = null;
        if (card.revealed) { try { img = localStorage.getItem(lsKey); } catch (e) {} if (img && !IMG_OK.test(img)) img = null; }
        if (!img) {
          let lastErr;
          for (let i = 0; i < 3 && !img; i++) { try { img = (await R.tokenURI(card.id)).image; } catch (e) { lastErr = e; await sleep(600 * (i + 1)); } }
          if (!img) throw lastErr;
          if (card.revealed) { try { localStorage.setItem(lsKey, img); } catch (e) {} }
        }
        return img; // data:image/svg+xml;base64,… for <img src>, never inlined into the page
      })().then(job.res, job.rej).finally(() => { active--; pump(); });
    }
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function loadArt(card, holder) {
    const img = el("img"); img.alt = card.revealed ? cardName(card.arcana) : t("card.unrevealed"); img.width = 300; img.height = 500; img.decoding = "async";
    holder.appendChild(img);
    const go = () => artFor(card).then((u) => { img.onload = () => { img.classList.add("in"); holder.classList.add("loaded"); }; img.src = u; }).catch(() => {});
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: "300px" }); io.observe(holder); }
    else go();
  }

  // ------------------------------------------------------------ tiles
  function tile(card, opts = {}) {
    const f = el("figure", "tile"); f.style.animationDelay = Math.min(opts.i || 0, 12) * 50 + "ms";
    const art = el("div", "art"); f.appendChild(art); loadArt(card, art);
    if (card.revealed) { art.classList.add("open"); art.tabIndex = 0; art.setAttribute("role", "button"); art.setAttribute("aria-label", t("m.read") + " · " + cardName(card.arcana));
      art.addEventListener("click", () => openDetail(card)); art.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(card); } }); }
    const cap = el("figcaption");
    cap.appendChild(el("h4", null, card.revealed ? cardName(card.arcana) : t("card.unrevealed")));
    const meta = el("div", "meta");
    meta.appendChild(el("span", null, t("card.no", { id: card.id })));
    if (card.revealed) meta.appendChild(el("span", card.reversed ? "" : "g", orient(card)));
    if (card.free) meta.appendChild(el("span", null, t("card.free")));
    if (card.listing && card.listing > 0n && !opts.market) meta.appendChild(el("span", "g", t("card.listed", { p: FAL.fmtEth(card.listing) })));
    const who = (k) => elH("span", null, esc(t(k, { a: "\u0000" })).replace("\u0000", `<span class="addr">${esc(FAL.short(card.owner))}</span>`));
    if (opts.by) meta.appendChild(who("chron.by"));
    if (opts.market) meta.appendChild(who("bazaar.seller"));
    cap.appendChild(meta);
    if (opts.actions && opts.actions.length) { const a = el("div", "acts"); opts.actions.forEach((b) => a.appendChild(b)); cap.appendChild(a); }
    f.appendChild(cap);
    return f;
  }
  function btn(label, cls, fn) { const b = el("button", "btn " + (cls || "btn-ghost")); b.type = "button"; b.textContent = label; b.addEventListener("click", () => fn(b)); return b; }

  // ------------------------------------------------------------ data
  // chain clock: trust the latest block's timestamp over a device clock that may be off
  let skew = 0; const now = () => Date.now() + skew;
  // When every RPC is struggling the reads fail after their own retries; try again on a gentle
  // backoff (and from the "Retry now" link) instead of leaving the page half-empty.
  let retryT = null, retryN = 0;
  function scheduleRetry() {
    if (retryT) return;
    const ms = Math.min(60000, 4000 * 2 ** retryN++);
    retryT = setTimeout(() => { retryT = null; refreshAll(); }, ms);
  }
  function loaded() { retryN = 0; }
  async function loadStats() {
    try { S.stats = await R.stats(); const d = S.stats.blockTs * 1000 - Date.now(); skew = Math.abs(d) > 30000 ? d : 0; loaded(); }
    catch (e) { console.warn(e); if (!e.rpc) scheduleRetry(); }
    renderHero();
  }
  async function loadMe() {
    if (!S.acct) { S.me = null; S.myCards = []; renderAll(); return; }
    try {
      S.me = await R.wallet(S.acct);
      S.myCards = await R.cards(S.me.ids);
      S.myCards.sort((a, b) => b.id - a.id);
    } catch (e) { console.warn(e); if (!e.rpc) scheduleRetry(); }
    renderAll();
  }
  async function loadMarket() {
    if (!S.stats) { renderMarket(); renderChron(); return; }
    const n = S.stats.totalDrawn; const ids = []; for (let i = 1; i <= n; i++) ids.push(i);
    try {
      const lp = await FAL.multi(ids.map((id) => ({ data: "0x115bc936" + id.toString(16).padStart(64, "0") })));
      const listed = ids.filter((id, i) => lp[i] && BigInt(lp[i]) > 0n);
      S.listings = (await R.cards(listed)).filter((c) => c.listing > 0n);
      S.swaps = await R.swaps(S.stats.swapCount);
      const sid = new Set(); S.swaps.forEach((w) => { sid.add(Number(w.give)); sid.add(Number(w.want)); });
      S.swapCards = new Map((await R.cards([...sid])).map((c) => [c.id, c]));
      const chronIds = []; for (let i = n; i > Math.max(0, n - 14); i--) chronIds.push(i);
      S.chron = await R.cards(chronIds);
      S.marketLoaded = true;
    } catch (e) { console.warn(e); if (!e.rpc) scheduleRetry(); }
    renderMarket(); renderSwaps(); renderChron();
  }
  async function refreshAll() { await loadStats(); await Promise.all([loadMe(), loadMarket()]); }

  // ------------------------------------------------------------ wallet UI
  function renderWallet() {
    const b = $("#wallet-btn");
    b.classList.toggle("connected", !!S.acct && S.chainOk); b.classList.toggle("wrong", !!S.acct && !S.chainOk);
    b.textContent = S.acct ? (S.chainOk ? FAL.short(S.acct) : t("wallet.wrongChain")) : t("wallet.connect");
  }
  async function syncChain() { try { S.chainOk = (await FAL.chainId()) === CFG.chainId; } catch (e) { S.chainOk = true; } renderWallet(); }
  function openWallets() {
    FAL.discover();
    const list = $("#wallet-list"); list.innerHTML = "";
    const provs = FAL.allProviders();
    if (S.acct) {
      const li = el("li"); li.appendChild(el("p", "fine", t("wallet.connected", { a: FAL.short(S.acct) })));
      const d = el("button", null, t("wallet.disconnect")); d.type = "button";
      d.onclick = () => { FAL.disconnect(); S.acct = null; $("#wallet-modal").close(); renderWallet(); loadMe(); };
      li.appendChild(d); list.appendChild(li);
    } else provs.forEach((p) => {
      const li = el("li"); const b = el("button"); b.type = "button";
      // EIP-6963 icons must be data: URIs; anything else (or an SVG with script) is only ever an <img>.
      if (typeof p.info.icon === "string" && /^data:image\/(svg\+xml|png|jpeg|webp|gif)[;,]/i.test(p.info.icon)) { const im = el("img"); im.alt = ""; im.src = p.info.icon; b.appendChild(im); }
      b.appendChild(el("span", null, String(p.info.name || "Wallet").slice(0, 60)));
      b.onclick = async () => { $("#wallet-modal").close(); await doConnect(p); };
      li.appendChild(b); list.appendChild(li);
    });
    const none = !S.acct && !provs.length; $("#wallet-none").hidden = !none;
    if (none) {
      const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      $("#wallet-none-hint").textContent = mobile ? t("wallet.noneMobile") : t("wallet.noneDesk");
      const dl = $("#wallet-deeplinks"); dl.innerHTML = "";
      if (mobile) {
        const here = location.href.split("#")[0];
        [["Coinbase Wallet · Base app", "https://go.cb-w.com/dapp?cb_url=" + encodeURIComponent(here)], ["MetaMask", "https://metamask.app.link/dapp/" + here.replace(/^https?:\/\//, "")]]
          .forEach(([n, u]) => { const li = el("li"); const a = el("a", null, n); a.href = u; a.rel = "noopener"; li.appendChild(a); dl.appendChild(li); });
      }
    }
    $("#wallet-modal").showModal();
  }
  async function doConnect(p) {
    const b = $("#wallet-btn"); b.textContent = t("wallet.connecting"); b.classList.add("busy");
    try { S.acct = await FAL.connect(p); await FAL.ensureBase().catch(() => {}); await syncChain(); await loadMe(); }
    catch (e) { fail(e); }
    finally { b.classList.remove("busy"); renderWallet(); }
  }
  async function needWallet() {
    if (S.acct) { if (!S.chainOk) { await FAL.ensureBase(); await syncChain(); } return true; }
    const provs = FAL.allProviders();
    if (provs.length === 1) { await doConnect(provs[0]); return !!S.acct; }
    openWallets(); return false;
  }

  // ------------------------------------------------------------ hero / draw
  function nextDrawAt() { return S.me && S.me.lastDrawAt ? (S.me.lastDrawAt + 86400) * 1000 : 0; }
  // a fact value with an optional small suffix, as DOM nodes; a soft shimmer while it is unknown
  function fact(dd, main, small) { dd.textContent = main; dd.removeAttribute("aria-busy"); if (small) { dd.appendChild(document.createTextNode(" ")); dd.appendChild(el("small", null, small)); } }
  function skel(dd) { if (dd.querySelector(".sk")) return; dd.textContent = ""; dd.setAttribute("aria-busy", "true"); const k = el("span", "sk"); k.setAttribute("aria-hidden", "true"); dd.appendChild(k); }
  function renderHero() {
    const st = S.stats;
    if (st) fact($("#f-drawn"), st.totalDrawn.toLocaleString(S.lang)); else skel($("#f-drawn"));
    if (st) fact($("#f-left"), (7777 - st.paidMinted).toLocaleString(S.lang), t("hero.of", { n: (7777).toLocaleString(S.lang) })); else skel($("#f-left"));
    const nd = nextDrawAt(); const waiting = nd > now();
    const next = $("#f-next"); const b = $("#draw-btn span");
    if (!S.acct || !S.me) { if (st) fact(next, t("hero.free"), t("hero.then", { p: FAL.fmtEth(st.price) })); else skel(next); b.textContent = t("hero.cta"); }
    else if (S.me.price === 0n) { fact(next, t("hero.free")); b.textContent = t("hero.ctaFree"); }
    else { fact(next, FAL.fmtEth(S.me.price), "ETH"); b.textContent = t("hero.ctaPaid", { p: FAL.fmtEth(S.me.price) }); }
    $("#draw-btn").disabled = waiting || S.busy || (st && st.paidMinted >= 7777 && S.me && S.me.price > 0n);
    // The 24h cooldown holds for every draw after the first, paid or free (contract: TooSoon is
    // checked before the price), so while it runs the button is off and says so itself.
    if (waiting && S.acct) b.textContent = t("hero.ctaWait");
    $("#draw-btn").classList.toggle("resting", waiting);
    const w = $("#wait"); w.hidden = !waiting; if (waiting) w.textContent = t("hero.wait", { t: fmtLeft(nd - now()) });
    $("#draw-note").textContent = `${t("hero.noteLimit")} ${t("hero.note")}` + (!S.me || S.me.price === 0n ? " " + t("hero.noteFree") : "");
  }
  setInterval(() => { if (nextDrawAt()) { const before = $("#draw-btn").disabled; renderHero(); if (before && !$("#draw-btn").disabled) loadMe(); } }, 1000);

  function setStep(name, hint) {
    const order = ["sign", "pour", "stars", "reveal"]; const k = order.indexOf(name);
    $$(".steps li").forEach((li, i) => { li.classList.toggle("on", i === k); li.classList.toggle("did", i < k); });
    $("#ritual-hint").textContent = hint || "";
  }
  function stage(state) { $("#stage").dataset.state = state; }

  async function drawFlow() {
    if (S.busy) return;
    const wasConnected = !!S.acct;
    try { if (!(await needWallet())) return; } catch (e) { return fail(e); }
    // This click connected the wallet: show the wallet's real state (cooldown, price) and let the
    // visitor press Draw again. Nothing is estimated or sent as part of connecting.
    if (!wasConnected) { if (S.me && !(nextDrawAt() > now())) toast(t("wallet.readyDraw")); return; }
    try { S.me = await R.wallet(S.acct); } catch (e) { return fail(e); }
    renderHero();
    if (nextDrawAt() > now()) return toast(t("err.TooSoon") + " (" + fmtLeft(nextDrawAt() - now()) + ")", true);
    if (S.me.price > 0n) {
      let bal = null; try { bal = await R.balance(S.acct); } catch (e) {}
      if (bal !== null && bal < S.me.price) { S.drawing = true; const m = fundsMsg(S.me.price); S.drawing = false; return toast(m, true); }
    }
    S.busy = true; S.drawing = true; renderHero();
    const flip = $("#flip"); flip.classList.remove("flipped"); $("#reading").hidden = true; $("#img-back").src = BASE + "img/card-back.svg";
    stage("busy"); setStep("sign", t("stage.signHint")); $("#ritual-act").hidden = true;
    let hash;
    try {
      hash = await FAL.send(TX.draw(), S.me.price);
    } catch (e) { S.busy = false; stage("idle"); renderHero(); const r = rejected(e) ? toast(t("toast.rejected")) : fail(e); S.drawing = false; return r; }
    S.drawing = false;
    setStep("pour", t("stage.pourHint"));
    let id;
    try { const rc = await FAL.wait(hash); id = FAL.drawnIdFrom(rc); } catch (e) { S.busy = false; stage("idle"); renderHero(); return fail(e); }
    S.lastTx = hash;
    try { localStorage.setItem("fal.pending", String(id)); } catch (e) {}
    loadMe(); loadStats();
    await revealFlow(id);
  }

  async function revealFlow(id, opts = {}) {
    S.busy = true; stage("busy"); $("#ritual-act").hidden = true;
    const flip = $("#flip"); flip.classList.remove("flipped"); $("#reading").hidden = true;
    R.tokenURI(id).then((j) => { $("#img-back").src = j.image; }).catch(() => {});
    setStep("stars", t("stage.starsHint"));
    let card, asked = false;
    for (let i = 0; i < 600; i++) {
      try { [card] = await R.cards([id]); } catch (e) {}
      if (card && card.revealed) break;
      let ready = false; try { ready = await R.revealable(id); } catch (e) {}
      if (ready && !asked && opts.auto === false) {
        // resumed on a later visit: never send on page load; offer the reveal button instead
        asked = true; setStep("reveal", t("stage.revealHint")); $("#ritual-act").hidden = false;
        $("#reveal-btn").onclick = async () => {
          const b = $("#reveal-btn"); b.classList.add("busy");
          try { const h = await FAL.send(TX.reveal(id)); S.lastTx = h; await FAL.wait(h); } catch (er) { const n = FAL.errorName(er); if (!(n && n.name === "AlreadyRevealed") && !rejected(er)) fail(er); } finally { b.classList.remove("busy"); }
        };
      } else if (ready && !asked) {
        asked = true; setStep("reveal", t("stage.revealHint"));
        try { const h = await FAL.send(TX.reveal(id)); S.lastTx = h; await FAL.wait(h); continue; }
        catch (e) {
          const n = FAL.errorName(e); if (n && n.name === "AlreadyRevealed") continue;
          if (!rejected(e)) fail(e);
          // let the user retry by hand; keep watching in case someone else reveals it
          $("#ritual-act").hidden = false;
          $("#reveal-btn").onclick = async () => {
            const b = $("#reveal-btn"); b.classList.add("busy");
            try { const h = await FAL.send(TX.reveal(id)); S.lastTx = h; await FAL.wait(h); } catch (er) { if (!rejected(er)) fail(er); } finally { b.classList.remove("busy"); }
          };
        }
      }
      await sleep(1500);
    }
    if (!card || !card.revealed) { S.busy = false; stage("idle"); renderHero(); return toast(t("toast.timeout"), true); }
    try { localStorage.removeItem("fal.pending"); } catch (e) {}
    await showReveal(card);
    S.busy = false; renderHero(); loadMe(); loadMarket();
  }

  async function showReveal(card) {
    let url; try { url = await artFor(card); } catch (e) { try { url = await artFor(card); } catch (er) {} }
    const front = $("#img-front");
    await new Promise((res) => { if (!url) return res(); front.onload = res; front.onerror = res; front.src = url; });
    front.alt = cardName(card.arcana) + " · " + orient(card);
    $("#ritual-act").hidden = true; stage("done");
    requestAnimationFrame(() => $("#flip").classList.add("flipped"));
    S.revealed = card; renderReading();
    $("#reading").hidden = false;
    setTimeout(() => { const r = $("#reading").getBoundingClientRect(); if (r.top > innerHeight - 80) $("#reading").scrollIntoView({ behavior: "smooth", block: "center" }); }, 2200);
  }
  function renderReading() {
    const c = S.revealed; if (!c) return;
    $("#r-meta").textContent = numLabel(c.arcana) + t("card.no", { id: c.id });
    $("#r-name").textContent = cardName(c.arcana);
    $("#r-orient").textContent = orient(c);
    const m = md(c.arcana); $("#r-text").textContent = m ? m.adv : "";
    meanBlock($("#r-mean"), c.arcana, c.reversed, { mine: true, noAdvice: true });
    const a = $("#r-tx"); if (S.lastTx) { a.href = tx(S.lastTx); a.hidden = false; } else a.href = addrUrl(CFG.fortune);
  }

  // ------------------------------------------------------------ deck
  function distinct() { const s = new Set(); S.myCards.forEach((c) => { if (c.revealed && c.arcana !== 21) s.add(c.arcana); }); return s; }
  function renderDeck() {
    const grid = $("#deck-grid"); grid.innerHTML = "";
    const have = distinct();
    $("#deck-progress").innerHTML = esc(t("deck.progress", { n: "\u0001" })).replace("\u0001", `<b>${have.size | 0}</b>`);
    const ticks = $("#ticks77"); if (!ticks.children.length) for (let a = 0; a < 78; a++) { if (a === 21) continue; const i = el("i"); i.dataset.a = a; if (a < 22) i.classList.add("maj"); i.title = CARDS[a].en; ticks.appendChild(i); }
    $$("i", ticks).forEach((i) => { i.classList.toggle("on", have.has(+i.dataset.a)); i.title = cardName(+i.dataset.a); });

    const lg = S.stats && S.stats.legendId;
    $("#legend-txt").textContent = lg ? t("deck.legendTaken", { id: lg }) : t("deck.legendOpen");
    $("#claim-btn").hidden = !(S.acct && !lg && have.size === 77);

    const empty = $("#deck-empty");
    if (!S.acct) { empty.hidden = false; empty.textContent = t("deck.connect"); $("#reveal-all").hidden = true; return; }
    if (!S.me) { empty.hidden = false; empty.textContent = t("deck.loading"); return; }
    empty.hidden = S.myCards.length > 0; empty.textContent = t("deck.empty");
    const hidden = S.myCards.filter((c) => !c.revealed);
    const ra = $("#reveal-all"); ra.hidden = hidden.length < 2; ra.textContent = t("deck.revealAll", { n: hidden.length });
    ra.onclick = () => act(ra, () => FAL.send(TX.revealMany(hidden.map((c) => c.id))), t("toast.revealed"));
    S.myCards.forEach((c, i) => {
      const actions = [];
      if (!c.revealed) actions.push(btn(t("act.reveal"), "btn-gold", (b) => act(b, () => FAL.send(TX.reveal(c.id)), t("toast.revealed"))));
      else if (!c.free) {
        if (c.listing > 0n) actions.push(btn(t("act.unlist"), "btn-ghost", (b) => act(b, () => FAL.send(TX.unlist(c.id)), t("toast.done"))));
        else actions.push(btn(t("act.list"), "btn-ghost", () => openList(c)));
      }
      grid.appendChild(tile(c, { i, actions }));
    });
  }
  async function act(b, fn, okMsg) {
    b.classList.add("busy");
    try { const h = await fn(); S.lastTx = h; await FAL.wait(h); toast(okMsg); await refreshAll(); }
    catch (e) { fail(e); } finally { b.classList.remove("busy"); }
  }
  function openList(c) {
    const m = $("#list-modal"); $("#list-title").textContent = t("act.listTitle", { id: c.id, name: cardName(c.arcana) });
    const inp = $("#list-price"); inp.value = ""; $("#list-fee").textContent = "";
    inp.oninput = () => { const w = FAL.parseEth(inp.value); $("#list-fee").textContent = w && w > 0n ? t("act.receive", { p: FAL.fmtEth(w - (w * 500n) / 10000n, 8) }) : ""; };
    m.returnValue = ""; m.showModal();
    m.onclose = () => {
      if (m.returnValue !== "ok") return;
      const w = FAL.parseEth(inp.value); if (!w || w <= 0n) return toast(t("toast.badPrice"), true);
      const dummy = el("button"); act(dummy, () => FAL.send(TX.list(c.id, w)), t("toast.listed"));
    };
  }

  // ------------------------------------------------------------ spread
  function layout(shuffle) {
    const pool = S.myCards.filter((c) => c.revealed);
    const byArc = new Map(); pool.forEach((c) => { if (!byArc.has(c.arcana)) byArc.set(c.arcana, c); });
    let picks = Array.from(byArc.values()); if (picks.length < 3) picks = pool.slice();
    if (picks.length < 3) { S.spread = null; return; }
    // seeded by day + wallet so a reload shows the same reading; "shuffle again" uses real randomness
    let seed = 0; const day = new Date().toISOString().slice(0, 10) + (S.acct || "");
    for (const ch of day) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = shuffle ? Math.random : () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = picks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [picks[i], picks[j]] = [picks[j], picks[i]]; }
    S.spread = picks.slice(0, 3);
  }
  function renderSpread() {
    const n = S.myCards.filter((c) => c.revealed).length;
    const msg = $("#spread-msg"), b = $("#spread-btn");
    const slots = $$(".slot"); $("#spread-row").classList.toggle("has", !!S.spread);
    if (!S.spread) {
      $("#spread-reading").hidden = true;
      slots.forEach((s) => { s.classList.remove("filled"); const sc = $(".slot-card", s); sc.innerHTML = ""; $("strong", s).textContent = ""; $("em", s).textContent = ""; $("p", s).textContent = ""; });
      msg.textContent = n === 0 ? t("spread.need") : n < 3 ? t("spread.need1", { n }) : "";
      b.textContent = t("spread.lay"); b.disabled = n < 3; return;
    }
    msg.textContent = ""; b.disabled = false; b.textContent = t("spread.again");
    S.spread.forEach((c, i) => {
      const s = slots[i]; s.classList.add("filled"); const sc = $(".slot-card", s);
      if (sc.dataset.id !== String(c.id)) { sc.innerHTML = ""; sc.dataset.id = c.id; loadArtInto(c, sc); }
      const m = md(c.arcana); const pos = ["past", "present", "future"][i];
      $("strong", s).textContent = cardName(c.arcana); $("em", s).textContent = orient(c); $("p", s).innerHTML = m ? (c.reversed && c.arcana !== 21 ? m.kwr : m.kw).slice(0, 3).map((w) => `<span class="nw">${esc(w)}</span>`).join(" · ") : "";
      const sc2 = $(".slot-card", s); if (!sc2.dataset.click) { sc2.dataset.click = 1; sc2.addEventListener("click", () => { const k = S.spread && S.spread[i]; if (k) openDetail(k); }); }
    });
    renderSpreadReading();
  }
  function renderSpreadReading() {
    const box = $("#spread-reading"); const sp = S.spread; const M = MM();
    if (!sp) { box.hidden = true; return; }
    if (!M) { box.hidden = false; box.innerHTML = `<p class="fine">${esc(t("m.loading"))}</p>`; needMeanings(); return; }
    const majors = sp.filter((c) => c.arcana < 22).length, revs = sp.filter((c) => c.reversed && c.arcana !== 21).length;
    const suits = [0, 0, 0, 0]; sp.forEach((c) => { if (c.arcana >= 22) suits[Math.floor((c.arcana - 22) / 14)]++; });
    let open = majors === 3 ? t("sr.allMajor") : majors === 2 ? t("sr.majors", { n: majors }) : "";
    if (!open) { const top = suits.indexOf(Math.max(...suits)); open = suits[top] >= 2 ? t("sr.suit" + top) : t("sr.mixed"); }
    if (revs >= 2) open += " " + t("sr.revMany", { n: t("sr.n" + revs) });
    const pos = ["past", "present", "future"];
    let h = `<p class="eyebrow">${esc(t("sr.title"))}</p><p class="sr-open">${esc(open)}</p>`;
    sp.forEach((c, i) => {
      const m = M[c.arcana]; const rv = c.reversed && c.arcana !== 21;
      const extra = rv ? " " + t("sr.rev", { a: m.kwr[0], b: m.kwr[1] }) : "";
      h += `<div class="sr-step"><p class="sr-h"><span>${esc(t("sr." + pos[i]))}</span> ${esc(cardName(c.arcana))}</p><p>${esc(m[pos[i]] + extra)}</p><p class="sr-self">${esc(rv ? m.selfR : m.self)}</p></div>`;
    });
    const mid = M[sp[1].arcana], fut = M[sp[2].arcana];
    h += `<p class="sr-close">${esc(t("sr.close", { adv: mid.adv.charAt(0).toLocaleLowerCase(S.lang) + mid.adv.slice(1) }))}</p><figure class="reflect"><figcaption class="eyebrow">${esc(t("m.reflect"))}</figcaption><blockquote>${esc(fut.q)}</blockquote></figure>`;
    h += `<p class="fine mean-disc">${esc(t("m.disc"))}</p>`;
    box.innerHTML = h; box.hidden = false;
  }
  function loadArtInto(c, holder) { artFor(c).then((u) => { const img = el("img"); img.alt = cardName(c.arcana); img.src = u; holder.appendChild(img); }).catch(() => {}); }

  // ------------------------------------------------------------ card detail
  function openDetail(card) {
    S.detail = card; const d = $("#card-modal");
    const art = $("#cm-art"); art.innerHTML = ""; loadArtInto(card, art);
    renderDetail(); if (!d.open) d.showModal(); d.scrollTop = 0; $(".cm-body", d).scrollTop = 0;
  }
  function renderDetail() {
    const c = S.detail; if (!c) return;
    $("#cm-meta").textContent = numLabel(c.arcana) + t("card.no", { id: c.id }) + " · " + orient(c);
    $("#cm-name").textContent = cardName(c.arcana);
    meanBlock($("#cm-mean"), c.arcana, c.reversed, { mine: S.myCards.some((x) => x.id === c.id) });
  }

  // ------------------------------------------------------------ market + swaps
  function renderMarket() {
    const g = $("#market-grid"); g.innerHTML = "";
    emptyOrSkel($("#market-empty"), S.listings.length > 0, "bazaar.none", 0);
    S.listings.forEach((c, i) => {
      const mine = S.acct && c.owner === S.acct;
      const actions = [mine ? btn(t("act.unlist"), "btn-ghost", (b) => act(b, () => FAL.send(TX.unlist(c.id)), t("toast.done")))
        : btn(t("bazaar.buy", { p: FAL.fmtEth(c.listing) }), "btn-gold", async (b) => { try { if (!(await needWallet())) return; } catch (e) { return fail(e); } act(b, () => FAL.send(TX.buy(c.id, c.listing), c.listing), t("toast.bought")); })];
      g.appendChild(tile(c, { i, market: true, actions }));
    });
    const owed = S.me && S.me.owed > 0n; $("#owed").hidden = !owed;
    if (owed) { $("#owed-txt").textContent = t("bazaar.owed", { p: FAL.fmtEth(S.me.owed) }); $("#withdraw-btn").onclick = (ev) => act(ev.currentTarget, () => FAL.send(TX.withdraw(S.acct)), t("toast.done")); }
  }
  function renderSwaps() {
    const fee = S.stats ? FAL.fmtEth(S.stats.swapFee) : "0.000032";
    $("#swaps-lede").textContent = t("bazaar.swapsLede", { f: fee });
    const me = S.acct; const inc = $("#swaps-in"), out = $("#swaps-out"); inc.innerHTML = ""; out.innerHTML = "";
    const mineIn = me ? S.swaps.filter((s) => s.taker.toLowerCase() === me) : [];
    const mineOut = me ? S.swaps.filter((s) => s.maker.toLowerCase() === me) : [];
    const nm = (id) => { const c = S.swapCards && S.swapCards.get(Number(id)); return `No. ${esc(String(BigInt(id)))}` + (c && c.revealed ? ` · <em>${esc(cardName(c.arcana))}</em>` : ""); };
    const line = (s, b) => { const li = el("li"); li.appendChild(elH("span", null, esc(t("bazaar.swapLine2", { give: "\u0001", want: "\u0002" })).replace("\u0001", nm(s.give)).replace("\u0002", nm(s.want)))); li.appendChild(b); return li; };
    mineIn.forEach((s) => inc.appendChild(line(s, btn(t("bazaar.accept", { f: fee }), "btn-gold btn-sm", (b) => act(b, () => FAL.send(TX.acceptSwap(s.id), S.stats.swapFee), t("toast.done"))))));
    mineOut.forEach((s) => out.appendChild(line(s, btn(t("bazaar.cancelSwap"), "btn-ghost btn-sm", (b) => act(b, () => FAL.send(TX.cancelSwap(s.id)), t("toast.done"))))));
    if (!mineIn.length) inc.appendChild(el("li", "none", t("bazaar.noSwaps")));
    if (!mineOut.length) out.appendChild(el("li", "none", t("bazaar.noSwaps")));
    const sel = $("#swap-give"); const keep = sel.value; sel.innerHTML = "";
    const tradable = S.myCards.filter((c) => c.revealed && !c.free);
    tradable.forEach((c) => { const o = el("option"); o.value = c.id; o.textContent = `No. ${c.id} · ${cardName(c.arcana)}`; sel.appendChild(o); });
    if (keep) sel.value = keep;
    $("#swap-note").textContent = S.acct && !tradable.length ? t("bazaar.noTradable") : "";
    $("#swap-form button").disabled = !tradable.length;
  }
  $("#swap-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const give = +$("#swap-give").value, want = parseInt($("#swap-want").value, 10);
    if (!give || !want) return toast(t("toast.badId"), true);
    act(ev.submitter || $("#swap-form button"), () => FAL.send(TX.offerSwap(give, want)), t("toast.done"));
  });

  // before the first successful read: a quiet shimmer (and ghost tiles), never a false "nothing here"
  function emptyOrSkel(p, has, key, ghosts, grid) {
    p.classList.toggle("loading", !S.marketLoaded);
    if (!S.marketLoaded) {
      p.hidden = false; p.textContent = ""; const k = el("span", "sk sk-line"); k.setAttribute("aria-hidden", "true"); p.appendChild(k); p.appendChild(el("span", "vh", t("net.loading")));
      if (grid) for (let i = 0; i < ghosts; i++) { const f = el("figure", "tile tile-sk"); f.setAttribute("aria-hidden", "true"); f.appendChild(el("div", "art")); grid.appendChild(f); }
      if (grid && ghosts) p.hidden = true;
      return;
    }
    p.hidden = has; p.textContent = t(key);
  }

  // ------------------------------------------------------------ chronicle
  function renderChron() {
    const g = $("#chron-grid"); g.innerHTML = "";
    emptyOrSkel($("#chron-empty"), S.chron.length > 0, "chron.none", 6, g);
    S.chron.forEach((c, i) => g.appendChild(tile(c, { i, by: true })));
  }

  function renderAll() { renderWallet(); renderHero(); renderDeck(); if (S.spread || S.myCards.length) { if (!S.spread) layout(false); } renderSpread(); renderMarket(); renderSwaps(); renderChron(); renderReading(); }

  // ------------------------------------------------------------ network pill
  function netUI(busy) {
    const n = $("#net"); if (!n) return;
    n.hidden = !busy; document.documentElement.classList.toggle("net-busy", busy);
    if (busy) $("#net-txt").textContent = t("net.busy");
  }

  // ------------------------------------------------------------ boot
  function dialTicks() {
    const g = $(".dial .ticks"); let d = "";
    for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2, r1 = 184, r2 = i % 10 === 0 ? 172 : i % 5 === 0 ? 177 : 180;
      d += `M${(200 + r1 * Math.cos(a)).toFixed(1)} ${(200 + r1 * Math.sin(a)).toFixed(1)}L${(200 + r2 * Math.cos(a)).toFixed(1)} ${(200 + r2 * Math.sin(a)).toFixed(1)}`; }
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); g.appendChild(p);
  }
  function navSpy() {
    const links = $$(".nav a"); if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) links.forEach((l) => l.classList.toggle("on", l.getAttribute("href") === "#" + x.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach((s) => io.observe(s));
  }
  async function boot() {
    if (window.FAL_I18N_STOP) window.FAL_I18N_STOP(); // the first-paint translator hands over to us
    S.lang = pickLang();
    $$(".lang button").forEach((b) => b.addEventListener("click", () => { S.lang = b.dataset.lang; try { localStorage.setItem("fal.lang", S.lang); } catch (e) {} $("#toast").hidden = true; applyI18n(); }));
    $("#wallet-btn").addEventListener("click", async () => { if (S.acct && !S.chainOk) { try { await FAL.ensureBase(); } catch (e) { fail(e); } return syncChain(); } openWallets(); });
    $("#draw-btn").addEventListener("click", drawFlow);
    $("#claim-btn").addEventListener("click", (ev) => act(ev.currentTarget, () => FAL.send(TX.claimLegend()), t("toast.done")));
    $("#spread-btn").addEventListener("click", () => { layout(!!S.spread); renderSpread(); });
    [["#a-fortune", CFG.fortune], ["#a-renderer", CFG.renderer], ["#a-tip", CFG.tipJar]].forEach(([s, a]) => { const e = $(s); e.href = addrUrl(a); e.textContent = FAL.short(a); e.title = a; });
    const cm = $("#card-modal");
    $("#cm-x").addEventListener("click", () => cm.close());
    cm.addEventListener("click", (e) => { if (e.target === cm) cm.close(); });
    cm.addEventListener("close", () => { S.detail = null; });
    dialTicks(); navSpy();
    FAL.NET.on(netUI);
    $("#net-retry").addEventListener("click", () => { clearTimeout(retryT); retryT = null; retryN = 0; refreshAll(); });
    W.onChange = async () => { await syncChain(); loadMe(); };
    W.listeners.push(() => { if ($("#wallet-modal").open && !S.acct) openWallets(); });
    applyI18n();
    const FC = window.FAL_FC;
    if (FC) requestAnimationFrame(() => setTimeout(FC.shown, 0)); // Farcaster: hide the host splash after first paint
    await loadStats();
    if (FC && FC.maybe) await FC.ready; // inside Farcaster the host wallet is the provider (resolves at once elsewhere)
    try { const a = await FAL.silentReconnect(); if (a) { S.acct = a; await syncChain(); } } catch (e) {}
    await Promise.all([loadMe(), loadMarket()]);
    // resume a card drawn in an earlier visit that is still face down
    let pend; try { pend = +localStorage.getItem("fal.pending"); } catch (e) {}
    if (pend && S.acct) { const c = S.myCards.find((x) => x.id === pend); if (c && !c.revealed) revealFlow(pend, { auto: false }); else { try { localStorage.removeItem("fal.pending"); } catch (e) {} } }
    setInterval(() => { if (!document.hidden && !S.busy) refreshAll(); }, 45000);
  }
  boot();
})();
