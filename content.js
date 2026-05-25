// content.js
let midMap = {};

chrome.storage.local.get(['midMap'], (result) => {
  if (result.midMap) {
    midMap = result.midMap;
    console.log(`🔁 Загружено ${Object.keys(midMap).length} mid-ключей`);
    scanAndLabelCards();
  } else {
    console.warn('Маппинг mid ещё не загружен, ждём...');
    setTimeout(() => chrome.storage.local.get(['midMap'], (res) => {
      if (res.midMap) {
        midMap = res.midMap;
        scanAndLabelCards();
      }
    }), 1000);
  }
});

function scanAndLabelCards() {
  const cards = document.querySelectorAll('.cs-card-item');
  console.log(`🔍 Найдено карточек: ${cards.length}`);
  cards.forEach(cardContainer => {
    const img = cardContainer.querySelector('img');
    if (!img) return;
    const src = img.src;
    const match = src.match(/\/media\/card-item\/([^?]+)/);
    if (!match) return;
    const mid = '/media/card-item/' + match[1];
    const collectionName = midMap[mid];
    if (collectionName && !cardContainer.querySelector('.remanga-collection-label')) {
      addLabelToCard(cardContainer, collectionName);
    }
  });
}

function addLabelToCard(cardContainer, collectionName) {
  const label = document.createElement('div');
  label.className = 'remanga-collection-label';
  label.textContent = collectionName;
  label.style.cssText = `
    position: absolute;
    bottom: 8px;
    left: 8px;
    right: 8px;
    background: rgba(0,0,0,0.7);
    color: #ffd966;
    font-size: 12px;
    font-weight: bold;
    padding: 4px 8px;
    border-radius: 8px;
    text-align: center;
    backdrop-filter: blur(4px);
    z-index: 1000;
    font-family: sans-serif;
    pointer-events: none;
    white-space: nowrap;
    overflow-x: hidden;
    text-overflow: ellipsis;
  `;
  if (getComputedStyle(cardContainer).position === 'static') {
    cardContainer.style.position = 'relative';
  }
  cardContainer.appendChild(label);
  cardContainer.style.border = '2px solid gold';
  cardContainer.style.borderRadius = '8px';
}

const observer = new MutationObserver(() => {
  scanAndLabelCards();
});
observer.observe(document.body, { childList: true, subtree: true });