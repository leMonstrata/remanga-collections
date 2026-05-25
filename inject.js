// inject.js – перехватывает fetch и XMLHttpRequest на /decks/*/open/
(function() {
  // Перехват fetch
  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    const url = args[0];
    if (typeof url === 'string' && url.includes('/decks/') && url.endsWith('/open/')) {
      const clonedResponse = response.clone();
      try {
        const data = await clonedResponse.json();
        if (Array.isArray(data) && data.length) {
          window.dispatchEvent(new CustomEvent('remangaCardsOpened', { detail: data }));
        }
      } catch(e) { console.error('fetch intercept error', e); }
    }
    return response;
  };

  // Перехват XMLHttpRequest
  const XHR = XMLHttpRequest.prototype;
  const originalOpen = XHR.open;
  const originalSend = XHR.send;

  XHR.open = function(method, url) {
    this._url = url;
    return originalOpen.apply(this, arguments);
  };

  XHR.send = function(body) {
    this.addEventListener('load', function() {
      if (this._url && this._url.includes('/decks/') && this._url.endsWith('/open/')) {
        try {
          const data = JSON.parse(this.responseText);
          if (Array.isArray(data) && data.length) {
            window.dispatchEvent(new CustomEvent('remangaCardsOpened', { detail: data }));
          }
        } catch(e) { console.error('XHR intercept error', e); }
      }
    });
    return originalSend.apply(this, arguments);
  };
})();