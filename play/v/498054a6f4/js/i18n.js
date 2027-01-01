// UI strings. {x} placeholders are filled by t(key, {x: ...}).
window.FAL_I18N = {
  en: {
    "meta.title": "Coffee Fortune · Pour a coffee, draw your card of the day",
    "nav.draw": "The Draw", "nav.deck": "Your Deck", "nav.spread": "The Spread", "nav.bazaar": "The Bazaar", "nav.chronicle": "Lately",
    "wallet.connect": "Connect", "wallet.connecting": "Connecting…", "wallet.disconnect": "Disconnect",
    "wallet.pick": "Choose a wallet", "wallet.none": "No wallet was found in this browser.",
    "wallet.noneMobile": "Open this page inside a wallet's browser:",
    "wallet.noneDesk": "Install a browser wallet (Coinbase Wallet, MetaMask, Rabby or Brave Wallet), then reload.",
    "wallet.wrongChain": "Switch to Base", "wallet.close": "Close",
    "hero.eyebrow": "No. I · The Draw",
    "hero.title": "Pour your coffee.<br><em>Your card is waiting.</em>",
    "hero.lede": "Settle in, take a sip, and draw one tarot card for your day. It is drawn and kept on Base: the art lives on chain, the contract has no owner, and your first card is on the house.",
    "hero.next": "Your next card", "hero.drawn": "Cards drawn", "hero.left": "Paid cards left",
    "hero.free": "Free", "hero.then": "then {p} ETH", "hero.of": "of {n}", "hero.connectToSee": "Connect to see",
    "hero.cta": "Draw today's card", "hero.ctaFree": "Draw your free card", "hero.ctaPaid": "Draw a card · {p} ETH",
    "hero.wait": "One card a day per wallet, free or paid. Your next card in {t}", "hero.ctaWait": "See you tomorrow",
    "hero.note": "Drawing mints your card face down. About four seconds later the next block's hash decides which card it is; turning it over is a second, tiny transaction (a fraction of a cent in gas). Anyone may reveal it, and the next person's draw reveals yours too.",
    "hero.noteFree": "Your first card is free and stays with you: welcome cards can't be sold or swapped.",
    "hero.noteLimit": "One draw per wallet every 24 hours.",
    "stage.idle": "Your coffee is ready. Draw whenever you are.",
    "step.sign": "Confirm in your wallet", "step.pour": "Shuffling the deck", "step.stars": "The stars choose",
    "step.reveal": "Turning your card", "step.done": "Here is your card",
    "stage.signHint": "Your wallet will ask you to confirm the draw.",
    "stage.pourHint": "Take a sip. Your card is being minted on Base.",
    "stage.starsHint": "The next block's hash picks your card. One more sip…",
    "stage.revealHint": "Confirm the small reveal in your wallet.",
    "stage.revealBtn": "Reveal my card", "stage.revealWhy": "Revealing costs a tiny bit of gas. No hurry? Finish your coffee; the next person's draw will reveal it for you.",
    "stage.again": "See it in your deck",
    "card.upright": "Upright", "card.reversed": "Reversed", "card.legend": "Legend · 1 of 1",
    "card.no": "No. {id}", "card.unrevealed": "Face down", "card.free": "Welcome card", "card.listed": "Listed · {p} ETH",
    "card.tx": "View on Basescan",
    "deck.eyebrow": "No. II · Your Deck", "deck.title": "The cards you keep",
    "deck.lede": "Seventy-seven cards can be drawn. Hold every one of them at once and the seventy-eighth, XXI The World, is yours: a single legend, minted once, for the first wallet to complete the deck.",
    "deck.progress": "{n} of 77 distinct cards", "deck.empty": "No cards yet. Your first one is free.",
    "deck.connect": "Connect a wallet to see your deck.", "deck.loading": "Reading your deck from the chain…",
    "deck.legendTitle": "XXI · The World", "deck.legendOpen": "Still unclaimed. Complete the deck to call it down.",
    "deck.legendTaken": "Claimed as card No. {id}.", "deck.claim": "Claim The World",
    "deck.revealAll": "Reveal {n} face-down cards",
    "act.reveal": "Reveal", "act.list": "Sell", "act.unlist": "Unlist", "act.swap": "Offer a swap",
    "act.price": "Price in ETH", "act.confirm": "List it", "act.cancel": "Cancel",
    "spread.eyebrow": "No. III · The Spread", "spread.title": "Past, present, what may come",
    "spread.lede": "Three of the cards you hold, laid out like a slow conversation over coffee. A game of images, not a prophecy.",
    "spread.past": "Past", "spread.present": "Present", "spread.future": "What may come",
    "spread.lay": "Lay out a spread", "spread.again": "Shuffle again",
    "spread.need": "Draw at least three cards to lay out a spread.",
    "spread.need1": "You hold {n} of the three cards a spread needs.",
    "m.symbol": "The symbol", "m.upright": "Upright", "m.reversed": "Reversed", "m.yours": "your card",
    "m.love": "Love", "m.work": "Work & path", "m.self": "Self", "m.reflect": "Something to think about over your coffee", "m.advice": "Advice",
    "m.keywords": "Keywords", "m.loading": "Opening the book of meanings…", "m.read": "Read the card", "m.close": "Close",
    "m.disc": "A reading to enjoy and reflect on. Not a prediction.",
    "sr.title": "The reading", "sr.majors": "Two of the three cards are Major Arcana: this reading speaks of larger chapters of your life, not passing moods.",
    "sr.allMajor": "All three cards are Major Arcana, the great themes of the journey; treat this as a reading about direction, not details.",
    "sr.suit0": "Cups lead this reading: feeling, bonds and the inner tide are at its heart.",
    "sr.suit1": "Pentacles lead this reading: work, money, the body and the everyday ground beneath your feet.",
    "sr.suit2": "Swords lead this reading: thoughts, words and the truths you are weighing.",
    "sr.suit3": "Wands lead this reading: desire, drive and the fire that wants to act.",
    "sr.mixed": "Each card speaks from a different part of life, so the reading asks you to hold several threads at once.",
    "sr.revMany": "{n} of the cards came reversed: look for what is held back, turned inward, or asking for a gentler pace.",
    "sr.rev": "Reversed, it also carries {a} and {b}.",
    "sr.past": "Behind you", "sr.present": "Where you stand", "sr.future": "What may come",
    "sr.n2": "Two", "sr.n3": "All three",
    "sr.close": "If the three cards share one thread, it may be this: {adv}",
    "bazaar.eyebrow": "No. IV · The Bazaar", "bazaar.title": "Cards change hands here only",
    "bazaar.lede": "Cards can't be sent or approved; they move only through this contract's own market and swaps. Every sale sends 5% to the tip jar and the rest to the seller in the same transaction. Welcome cards never trade.",
    "bazaar.listings": "For sale", "bazaar.none": "Nothing is for sale yet.", "bazaar.buy": "Buy · {p} ETH", "bazaar.yours": "Yours",
    "bazaar.seller": "Seller {a}",
    "bazaar.swaps": "Swaps", "bazaar.swapsLede": "Offer one of your cards for a specific card someone else holds. The one who accepts pays a fixed {f} ETH fee to the tip jar.",
    "bazaar.incoming": "Offered to you", "bazaar.outgoing": "Your offers", "bazaar.noSwaps": "No open offers.",
    "bazaar.give": "Your card", "bazaar.want": "Card No. you want", "bazaar.propose": "Propose swap",
    "bazaar.accept": "Accept · {f} ETH", "bazaar.cancelSwap": "Withdraw offer",
    "bazaar.swapLine": "No. {give} for No. {want}", "bazaar.swapLine2": "{give}<br><small>for</small> {want}",
    "bazaar.owed": "{p} ETH from your sales is waiting for you.", "bazaar.withdraw": "Withdraw",
    "bazaar.noTradable": "You need a revealed, paid card to propose a swap.",
    "chron.eyebrow": "No. V · Lately", "chron.title": "Cards drawn lately",
    "chron.none": "No one has drawn a card yet. Care to be the first?", "chron.by": "by {a}",
    "foot.disclaimer": "For fun and art only. Not a real fortune, and not financial advice.",
    "foot.contract": "Contract", "foot.renderer": "Renderer", "foot.tipjar": "Tip jar",
    "foot.ownerless": "Ownerless, unpausable, no admin key. The art and rules are immutable.",
    "toast.rejected": "Cancelled in your wallet.", "toast.failed": "The transaction failed.",
    "toast.timeout": "Still pending. Check your wallet; your card will appear in your deck.",
    "toast.listed": "Listed.", "toast.bought": "It's yours.", "toast.revealed": "Revealed.", "toast.done": "Done.",
    "toast.badPrice": "Enter a price above zero.", "toast.badId": "Enter a card number.",
    "toast.rpc": "The network is busy. Trying again in a moment.",
    "net.busy": "Network is busy, retrying…", "net.retry": "Retry now", "net.loading": "Reading the chain…",
    "nav.t.draw": "Draw", "nav.t.deck": "Deck", "nav.t.spread": "Spread", "nav.t.bazaar": "Bazaar", "nav.t.chronicle": "Lately",
    "err.TooSoon": "One card a day. Come back tomorrow with a fresh cup.", "err.Underpaid": "Not enough ETH sent for this card.",
    "err.SoldOut": "All 7,777 paid cards have been drawn.", "err.LegendTaken": "The World has already been claimed.",
    "err.DeckIncomplete": "The deck isn't complete yet.", "err.NotOwner": "That card isn't yours.",
    "err.NotTradable": "Welcome cards can't be traded.", "err.NotListed": "That card is no longer for sale.",
    "err.PriceMismatch": "The price changed. Refresh and try again.", "err.OwnCard": "That's already your card.",
    "err.NotRevealed": "Reveal the card first.", "err.AlreadyRevealed": "Already revealed.",
    "err.TooEarly": "The stars need a few more seconds. Take another sip.", "err.StaleSwap": "This offer is no longer valid.",
    "err.NoSwap": "That offer no longer exists.", "err.Soulbound": "Cards can only move through the market.",
    "err.NonexistentToken": "No card with that number.", "err.funds": "Not enough ETH on Base for this transaction.",
    "err.generic": "The wallet or the network didn't answer as expected. Nothing was sent; give it a moment and try again.",
    "err.TipFailed": "The tip jar didn't accept the payment. Nothing was charged.", "err.NoCard": "No card with that number.",
    "err.ZeroAddress": "That address isn't valid.", "err.ZeroPrice": "Enter a price above zero.",
    "err.PayoutFailed": "The payout couldn't be sent. Your balance is safe; try again.", "err.NothingOwed": "There's nothing to withdraw.",
    "err.WrongFee": "The swap fee changed. Refresh and try again.",
    "err.fundsDraw": "Not enough ETH in your wallet. The next paid card is {p} ETH + gas.",
    "err.fundsFree": "Your first card is free, but Base still needs a tiny bit of gas (well under $0.01). Add a little ETH on Base to this wallet, then draw.",
    "err.fundsNeed": "Not enough ETH in your wallet for this. It needs about {p} ETH including gas.",
    "err.noWallet": "Connect your wallet first.", "err.pending": "Your wallet already has a request waiting. Open it and answer that one first.",
    "err.gas": "The network couldn't work out the gas for this. Nothing was sent.",
    "err.nonce": "Your wallet has another transaction in the way. Let it finish, then try again.",
    "err.network": "The network is busy right now. Nothing was sent; try again in a moment.",
    "err.sim": "The contract said no to this one. Nothing was sent.",
    "wallet.readyDraw": "Wallet connected. Press the button again to draw your card.",
    "act.receive": "You receive {p} ETH after the 5% fee.", "act.listTitle": "Sell No. {id} · {name}",
    "wallet.connected": "Connected as {a}",
    "time.h": "h", "time.m": "m", "time.s": "s",
  },
  tr: {
    "meta.title": "Kahve Falı · Kahveni koy, günün kartını çek",
    "nav.draw": "Kart Çek", "nav.deck": "Destem", "nav.spread": "Açılım", "nav.bazaar": "Çarşı", "nav.chronicle": "Son Kartlar",
    "wallet.connect": "Bağlan", "wallet.connecting": "Bağlanıyor…", "wallet.disconnect": "Bağlantıyı kes",
    "wallet.pick": "Cüzdanını seç", "wallet.none": "Bu tarayıcıda bir cüzdan bulamadık.",
    "wallet.noneMobile": "Bu sayfayı bir cüzdan uygulamasının içinden aç:",
    "wallet.noneDesk": "Tarayıcına bir cüzdan kur (Coinbase Wallet, MetaMask, Rabby ya da Brave Wallet), sonra sayfayı yenile.",
    "wallet.wrongChain": "Base ağına geç", "wallet.close": "Kapat",
    "hero.eyebrow": "No. I · Kart Çek",
    "hero.title": "Kahveni koy, rahatla.<br><em>Kartın seni bekliyor.</em>",
    "hero.lede": "Arkana yaslan, kahvenden bir yudum al ve günün tarot kartını çek. Kartın Base üzerinde çekilir, orada saklanır. Çizimler zincirin üstünde duruyor, kontratın sahibi yok, ilk kart da bizden.",
    "hero.next": "Sıradaki kartın", "hero.drawn": "Çekilen kart", "hero.left": "Kalan ücretli kart",
    "hero.free": "Ücretsiz", "hero.then": "sonra {p} ETH", "hero.of": "/ {n}", "hero.connectToSee": "Görmek için bağlan",
    "hero.cta": "Bugünün kartını çek", "hero.ctaFree": "İlk kartını ücretsiz çek", "hero.ctaPaid": "Kart çek · {p} ETH",
    "hero.wait": "Her cüzdana günde bir kart, ücretli ya da ücretsiz. Sıradaki kartın {t} sonra", "hero.ctaWait": "Yarın görüşürüz",
    "hero.note": "Kartı çektiğinde kartın kapalı olarak basılır. Dört saniye kadar sonra bir sonraki bloğun hash'i hangi kart olduğuna karar verir. Kartı açmak için ikinci, minicik bir işlem gerekir, gaz ücreti bir kuruştan az. Kartı herkes açabilir. Senden sonra kart çeken kişi de seninkini açmış olur.",
    "hero.noteFree": "İlk kartın ücretsiz ve hep seninle kalır. Hoş geldin kartları satılmaz, takas da edilmez.",
    "hero.noteLimit": "Her cüzdan 24 saatte bir kart çekebilir.",
    "stage.idle": "Kahven hazır. Sen de hazır olunca kartını çek.",
    "step.sign": "Cüzdanında onayla", "step.pour": "Deste karılıyor", "step.stars": "Yıldızlar seçiyor",
    "step.reveal": "Kartın açılıyor", "step.done": "İşte kartın",
    "stage.signHint": "Cüzdanın senden kart çekmeyi onaylamanı isteyecek.",
    "stage.pourHint": "Kahvenden bir yudum al. Kartın Base üzerinde basılıyor.",
    "stage.starsHint": "Hangi kart olacağına bir sonraki blok karar veriyor. Bir yudum daha…",
    "stage.revealHint": "Küçük açma işlemini cüzdanında onayla.",
    "stage.revealBtn": "Kartımı aç", "stage.revealWhy": "Açmak çok az gaz tutar. Acelen yoksa kahveni bitir. Senden sonra kart çeken kişi seninkini de açacak.",
    "stage.again": "Destende gör",
    "card.upright": "Düz", "card.reversed": "Ters", "card.legend": "Efsane · Tek nüsha",
    "card.no": "No. {id}", "card.unrevealed": "Kapalı", "card.free": "Hoş geldin kartı", "card.listed": "Satışta · {p} ETH",
    "card.tx": "Basescan'de gör",
    "deck.eyebrow": "No. II · Destem", "deck.title": "Biriktirdiğin kartlar",
    "deck.lede": "Çekilebilecek yetmiş yedi kart var. Hepsi aynı anda sende olursa yetmiş sekizincisi de senin olur: XXI Dünya. Desteyi ilk tamamlayan cüzdana bir kez basılan, tek nüsha bir efsane kart.",
    "deck.progress": "77 farklı kartın {n} tanesi sende", "deck.empty": "Henüz kartın yok. İlki bizden.",
    "deck.connect": "Desteni görmek için cüzdanını bağla.", "deck.loading": "Destene bakıyoruz…",
    "deck.legendTitle": "XXI · Dünya", "deck.legendOpen": "Henüz kimsenin değil. Desteyi tamamla, senin olsun.",
    "deck.legendTaken": "No. {id} olarak sahibini buldu.", "deck.claim": "Dünya'yı al",
    "deck.revealAll": "Kapalı {n} kartı aç",
    "act.reveal": "Aç", "act.list": "Sat", "act.unlist": "Satıştan çek", "act.swap": "Takas öner",
    "act.price": "Fiyat (ETH)", "act.confirm": "Satışa koy", "act.cancel": "Vazgeç",
    "spread.eyebrow": "No. III · Açılım", "spread.title": "Geçmiş, şimdi, sonrası",
    "spread.lede": "Elindeki kartlardan üçünü yan yana açıyoruz, bir kahve sohbeti gibi. Bu bir resimler oyunu, kehanet değil.",
    "spread.past": "Geçmiş", "spread.present": "Şimdi", "spread.future": "Sonrası",
    "spread.lay": "Açılım yap", "spread.again": "Yeniden karıştır",
    "spread.need": "Açılım için en az üç kartın olmalı.",
    "spread.need1": "Açılım için üç kart lazım, sende {n} tane var.",
    "m.symbol": "Kartta ne var", "m.upright": "Düz", "m.reversed": "Ters", "m.yours": "senin kartın",
    "m.love": "Aşk", "m.work": "İş ve yol", "m.self": "Sen", "m.reflect": "Kahveni içerken bunu düşün", "m.advice": "Öğüt",
    "m.keywords": "Anahtar kelimeler", "m.loading": "Kartın anlamı açılıyor…", "m.read": "Kartı oku", "m.close": "Kapat",
    "m.disc": "Düşünmek ve keyif almak için bir yorum. Kehanet değil.",
    "sr.title": "Açılımın yorumu", "sr.majors": "Üç kartın ikisi Büyük Arkana. Bu açılım gelip geçen hâllerden değil, hayatının büyük sayfalarından söz ediyor.",
    "sr.allMajor": "Üç kart da Büyük Arkana. Bu açılım ayrıntılardan çok, gittiğin yönü anlatıyor.",
    "sr.suit0": "Bu açılımda Kupalar ağır basıyor. İşin merkezinde duygular, bağlar ve kalbin var.",
    "sr.suit1": "Bu açılımda Tılsımlar ağır basıyor. İş, para, beden ve gündelik hayat ön planda.",
    "sr.suit2": "Bu açılımda Kılıçlar ağır basıyor. Düşünceler, sözler ve kafanda tarttığın gerçekler ön planda.",
    "sr.suit3": "Bu açılımda Asalar ağır basıyor. İstek, heves ve harekete geçmek isteyen bir ateş var.",
    "sr.mixed": "Her kart hayatın başka bir köşesinden konuşuyor. Birkaç ipi aynı anda tutman gerekebilir.",
    "sr.revMany": "{n} kart ters geldi. Geri tutulan, içe dönen ya da biraz yavaşlamak isteyen şeylere bak.",
    "sr.rev": "Ters geldiği için içinde {a} ve {b} de var.",
    "sr.past": "Geride kalan", "sr.present": "Şu an", "sr.future": "Sonrası",
    "sr.n2": "İki", "sr.n3": "Üç",
    "sr.close": "Üç kartı bir ip bağlıyorsa, o ip belki de şu: {adv}",
    "bazaar.eyebrow": "No. IV · Çarşı", "bazaar.title": "Kartlar sadece burada el değiştirir",
    "bazaar.lede": "Kartlar başka bir cüzdana gönderilemez. Sadece bu kontratın kendi çarşısında satılır ya da takas edilir. Her satışta %5 bahşiş kavanozuna gider, kalanı aynı işlemde satıcıya geçer. Hoş geldin kartları hiç satılmaz.",
    "bazaar.listings": "Satıştakiler", "bazaar.none": "Şimdilik satışta kart yok.", "bazaar.buy": "Satın al · {p} ETH", "bazaar.yours": "Senin",
    "bazaar.seller": "Satıcı {a}",
    "bazaar.swaps": "Takaslar", "bazaar.swapsLede": "Kartlarından birini, başka birindeki belli bir kartla değişmeyi teklif et. Kabul eden kişi bahşiş kavanozuna sabit {f} ETH öder.",
    "bazaar.incoming": "Sana gelen teklifler", "bazaar.outgoing": "Senin tekliflerin", "bazaar.noSwaps": "Açık teklif yok.",
    "bazaar.give": "Vereceğin kart", "bazaar.want": "İstediğin kartın numarası", "bazaar.propose": "Takas öner",
    "bazaar.accept": "Kabul et · {f} ETH", "bazaar.cancelSwap": "Teklifi geri çek",
    "bazaar.swapLine": "No. {give} karşılığında No. {want}", "bazaar.swapLine2": "{give}<br><small>karşılığında</small> {want}",
    "bazaar.owed": "Satışlarından {p} ETH seni bekliyor.", "bazaar.withdraw": "Parayı al",
    "bazaar.noTradable": "Takas teklif etmek için açılmış, ücretli bir kartın olmalı.",
    "chron.eyebrow": "No. V · Son Kartlar", "chron.title": "Son çekilen kartlar",
    "chron.none": "Henüz kimse kart çekmedi. İlk kahve senden olsun mu?", "chron.by": "{a} çekti",
    "foot.disclaimer": "Sadece eğlence ve sanat için. Gerçek bir fal değil, yatırım tavsiyesi hiç değil.",
    "foot.contract": "Kontrat", "foot.renderer": "Çizim kontratı", "foot.tipjar": "Bahşiş kavanozu",
    "foot.ownerless": "Sahibi yok, durdurulamaz, yönetici anahtarı yok. Çizimler de kurallar da değişmez.",
    "toast.rejected": "Cüzdanında iptal ettin.", "toast.failed": "İşlem gerçekleşmedi.",
    "toast.timeout": "Hâlâ bekliyor. Cüzdanına bir bak, kartın birazdan destende görünür.",
    "toast.listed": "Satışa kondu.", "toast.bought": "Artık senin.", "toast.revealed": "Kartın açıldı.", "toast.done": "Tamam.",
    "toast.badPrice": "Sıfırdan büyük bir fiyat yaz.", "toast.badId": "Bir kart numarası yaz.",
    "toast.rpc": "Ağ biraz yoğun. Birazdan yeniden deniyoruz.",
    "net.busy": "Ağ biraz yoğun, tekrar deniyorum…", "net.retry": "Şimdi dene", "net.loading": "Zincirden okunuyor…",
    "nav.t.draw": "Kart Çek", "nav.t.deck": "Destem", "nav.t.spread": "Açılım", "nav.t.bazaar": "Çarşı", "nav.t.chronicle": "Son Kartlar",
    "err.TooSoon": "Günde bir kart. Yarın taze bir kahveyle yine gel.", "err.Underpaid": "Bu kart için gönderilen ETH yetmedi.",
    "err.SoldOut": "7.777 ücretli kartın hepsi çekildi.", "err.LegendTaken": "Dünya'yı başkası çoktan aldı.",
    "err.DeckIncomplete": "Deste henüz tamamlanmadı.", "err.NotOwner": "Bu kart senin değil.",
    "err.NotTradable": "Hoş geldin kartları takas edilmez.", "err.NotListed": "Bu kart artık satışta değil.",
    "err.PriceMismatch": "Fiyat değişmiş. Sayfayı yenileyip tekrar dene.", "err.OwnCard": "Bu zaten senin kartın.",
    "err.NotRevealed": "Önce kartı aç.", "err.AlreadyRevealed": "Bu kart zaten açık.",
    "err.TooEarly": "Yıldızlar birkaç saniye daha istiyor. Bir yudum daha al.", "err.StaleSwap": "Bu teklif artık geçerli değil.",
    "err.NoSwap": "Bu teklif artık yok.", "err.Soulbound": "Kartlar sadece çarşıda el değiştirir.",
    "err.NonexistentToken": "Bu numarada bir kart yok.", "err.funds": "Bu işlem için Base'de yeterli ETH yok.",
    "err.generic": "Cüzdan ya da ağ beklediğimiz gibi cevap vermedi. Hiçbir şey gönderilmedi; biraz bekleyip yeniden dene.",
    "err.TipFailed": "Bahşiş kumbarası ödemeyi kabul etmedi. Hiçbir ücret alınmadı.", "err.NoCard": "Bu numarada bir kart yok.",
    "err.ZeroAddress": "Bu adres geçerli değil.", "err.ZeroPrice": "Sıfırdan büyük bir fiyat yaz.",
    "err.PayoutFailed": "Ödeme gönderilemedi. Bakiyen güvende; yeniden dene.", "err.NothingOwed": "Çekilecek bir şey yok.",
    "err.WrongFee": "Takas ücreti değişmiş. Sayfayı yenileyip tekrar dene.",
    "err.fundsDraw": "Cüzdanında yeterli ETH yok, bir sonraki ücretli kart {p} ETH + gaz.",
    "err.fundsFree": "İlk kartın ücretsiz, ama Base ağı işlem için minicik bir gaz ücreti istiyor (0,01 doların çok altında). Bu cüzdana Base üzerinde biraz ETH ekle, sonra kartını çek.",
    "err.fundsNeed": "Cüzdanında bunun için yeterli ETH yok. Gaz dahil yaklaşık {p} ETH gerekiyor.",
    "err.noWallet": "Önce cüzdanını bağla.", "err.pending": "Cüzdanında bekleyen bir istek var. Önce onu aç ve cevapla.",
    "err.gas": "Ağ bu işlemin gazını hesaplayamadı. Hiçbir şey gönderilmedi.",
    "err.nonce": "Cüzdanında önde bekleyen başka bir işlem var. Onun bitmesini bekle, sonra yeniden dene.",
    "err.network": "Ağ şu an yoğun. Hiçbir şey gönderilmedi; birazdan yeniden dene.",
    "err.sim": "Sözleşme bu işleme izin vermedi. Hiçbir şey gönderilmedi.",
    "wallet.readyDraw": "Cüzdan bağlandı. Kartını çekmek için düğmeye bir kez daha bas.",
    "act.receive": "%5 kesintiden sonra eline {p} ETH geçer.", "act.listTitle": "Satışa koy: No. {id} · {name}",
    "wallet.connected": "{a} olarak bağlısın",
    "time.h": "sa", "time.m": "dk", "time.s": "sn",
  },
};

// ------------------------------------------------------------------ first paint in the right language
// This file is a blocking <script> in <head>, so this runs before any of <body> is parsed.
// A manual EN/TR choice (localStorage fal.lang, written only by the EN/TR buttons) always wins;
// otherwise visitors whose timezone is Turkey's get Turkish and everyone else English, except inside a
// Farcaster client (iframe / React Native WebView / ?miniApp=true, see fc.js), which defaults to English.
// A MutationObserver translates every [data-i18n*] element the moment the parser inserts it.
// Observer callbacks are microtasks, which run before the browser gets a chance to paint, so the
// first frame is already in the chosen language, even when slow 3G delivers the HTML in pieces.
(function () {
  var d = document.documentElement, l = null, tz = "", fc = false;
  try { fc = !!window.ReactNativeWebView || window.self !== window.top || /[?&]miniApp=true(&|$)/.test(location.search); } catch (e) { fc = true; }
  window.FAL_FC_MAYBE = fc;
  try { l = localStorage.getItem("fal.lang"); } catch (e) {}
  if ((l !== "en" && l !== "tr") && fc) l = "en";
  if (l !== "en" && l !== "tr") {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    l = (tz === "Europe/Istanbul" || tz === "Asia/Istanbul" || tz === "Turkey") ? "tr" : "en";
  }
  window.FAL_LANG = l; d.lang = l;
  var D = window.FAL_I18N;
  var T = function (k) { return (D[l] && D[l][k] != null) ? D[l][k] : (D.en[k] != null ? D.en[k] : null); };
  try { if (T("meta.title")) document.title = T("meta.title"); } catch (e) {}
  var SEL = "[data-i18n],[data-i18n-html],[data-i18n-aria],[data-i18n-title],.lang button";
  function fix(e) {
    var k, s;
    if ((k = e.getAttribute("data-i18n")) != null && (s = T(k)) != null && e.textContent !== s) e.textContent = s;
    // dictionary markup only (trusted constants in this file, never chain or user data)
    if ((k = e.getAttribute("data-i18n-html")) != null && (s = T(k)) != null && e.innerHTML !== s) e.innerHTML = s;
    if ((k = e.getAttribute("data-i18n-aria")) != null && (s = T(k)) != null) e.setAttribute("aria-label", s);
    if ((k = e.getAttribute("data-i18n-title")) != null && (s = T(k)) != null) e.setAttribute("title", s);
    if (e.hasAttribute("data-lang") && e.parentNode && e.parentNode.classList && e.parentNode.classList.contains("lang")) e.classList.toggle("on", e.getAttribute("data-lang") === l);
  }
  function walk(n) {
    if (n.nodeType !== 1) return;
    if (n.matches(SEL)) fix(n);
    if (n.firstElementChild) { var all = n.querySelectorAll(SEL); for (var i = 0; i < all.length; i++) fix(all[i]); }
  }
  if (!window.MutationObserver) { window.FAL_I18N_STOP = function () { walk(d); }; return; }
  var mo = new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      // the parser may append the rest of an element's text in a later chunk: translate it again
      var t = r.target && r.target.nodeType === 1 ? r.target.closest("[data-i18n],[data-i18n-html]") : null;
      if (t) fix(t);
    }
  });
  mo.observe(d, { childList: true, subtree: true });
  // app.js calls this before it starts writing live text into [data-i18n] elements, so the
  // observer never "translates back" what the app rendered. DOMContentLoaded is only a backstop.
  var done = false;
  window.FAL_I18N_STOP = function () { if (done) return; done = true; walk(d); mo.takeRecords(); mo.disconnect(); };
  document.addEventListener("DOMContentLoaded", window.FAL_I18N_STOP);
})();
