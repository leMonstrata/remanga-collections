// background.js
let cardMap = {};       // card_id -> { collectionId, collectionName }
let midMap = {};        // cover.mid -> collectionName

async function loadMapping() {
  try {
    const url = chrome.runtime.getURL('data.json');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    const newCardMap = {};
    const newMidMap = {};

    for (const result of data.results || []) {
      const collectionName = result.name;
      for (const card of result.cards || []) {
        if (card.id) {
          newCardMap[card.id] = {
            collectionId: result.id,
            collectionName: collectionName
          };
        }
        if (card.cover && card.cover.mid) {
          newMidMap[card.cover.mid] = collectionName;
        }
      }
    }

    cardMap = newCardMap;
    midMap = newMidMap;
    await chrome.storage.local.set({ cardMap, midMap });
    console.log(`✅ Загружено карт: ${Object.keys(cardMap).length}, мидов: ${Object.keys(midMap).length}`);
  } catch (err) {
    console.error('❌ Ошибка загрузки data.json:', err.message);
  }
}

loadMapping();

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'reloadMapping') {
    loadMapping().then(() => sendResponse({ success: true }));
    return true;
  }
});