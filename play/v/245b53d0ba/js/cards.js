// Coffee Fortune · Kahve Falı — card names (entertainment only).
// Index = arcana id used on chain, identical to CoffeeRenderer.cardName():
// 0-21 Major (21 = The World, legend only), then 22-35 Cups, 36-49 Pentacles,
// 50-63 Swords, 64-77 Wands, each Ace..Ten, Page, Knight, Queen, King.
// The full meanings live in js/meanings-en.js / js/meanings-tr.js (loaded on demand).
(function () {
  const MAJOR_EN = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot",
    "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star",
    "The Moon", "The Sun", "Judgement", "The World"];
  const MAJOR_TR = ["Deli", "Büyücü", "Başrahibe", "İmparatoriçe", "İmparator", "Başrahip", "Âşıklar", "Savaş Arabası", "Güç", "Ermiş",
    "Kader Çarkı", "Adalet", "Asılan Adam", "Ölüm", "Denge", "Şeytan", "Kule", "Yıldız", "Ay", "Güneş", "Mahkeme", "Dünya"];
  const SUIT_EN = ["Cups", "Pentacles", "Swords", "Wands"];
  const SUIT_TR = ["Kupa", "Tılsım", "Kılıç", "Asa"];
  const RANK_EN = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
  const RANK_TR = ["Ası", "İkilisi", "Üçlüsü", "Dörtlüsü", "Beşlisi", "Altılısı", "Yedilisi", "Sekizlisi", "Dokuzlusu", "Onlusu", "Prensi", "Şövalyesi", "Kraliçesi", "Kralı"];
  const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

  const CARDS = [];
  for (let i = 0; i < 22; i++) CARDS.push({ id: i, en: MAJOR_EN[i], tr: MAJOR_TR[i], num: ROMAN[i], major: true });
  for (let s = 0; s < 4; s++) for (let r = 0; r < 14; r++) CARDS.push({
    id: 22 + s * 14 + r, en: RANK_EN[r] + " of " + SUIT_EN[s], tr: SUIT_TR[s] + " " + RANK_TR[r], num: "", major: false, suit: s, rank: r,
  });
  if (CARDS.length !== 78) console.warn("cards.js: expected 78 cards, got", CARDS.length);
  window.FAL_CARDS = CARDS;

  const BASE = ((document.currentScript && document.currentScript.src) || "").replace(/js\/[^/]*$/, "");
  // Lazy meanings: FAL_MEANINGS(lang) resolves to the array for that language.
  const wait = {};
  window.FAL_MEANINGS = function (lang) {
    const M = window.FAL_M || {};
    if (M[lang]) return Promise.resolve(M[lang]);
    if (!wait[lang]) wait[lang] = new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = BASE + "js/meanings-" + lang + ".js?v=5"; s.async = true;
      s.onload = () => (window.FAL_M && window.FAL_M[lang] ? res(window.FAL_M[lang]) : rej(new Error("meanings")));
      s.onerror = () => { delete wait[lang]; rej(new Error("meanings")); };
      document.head.appendChild(s);
    });
    return wait[lang];
  };
})();
