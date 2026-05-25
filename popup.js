document.getElementById('reload').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'reloadMapping' });
  document.getElementById('status').innerText = 'Обновление...';
});

chrome.storage.local.get(['cardMap'], (res) => {
  const count = Object.keys(res.cardMap || {}).length;
  document.getElementById('status').innerText = `Загружено карт: ${count}`;
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'mappingUpdated') {
    chrome.storage.local.get(['cardMap'], (res) => {
      const count = Object.keys(res.cardMap || {}).length;
      document.getElementById('status').innerText = `Загружено карт: ${count}`;
    });
  }
});