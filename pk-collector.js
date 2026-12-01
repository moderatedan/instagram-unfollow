// instagram-unfollow — Step 1: PK Collector
// Paste into console on instagram.com and leave running while you browse.
// Captures username→ID mappings needed by unfollow.js.
//
// Check progress: Object.keys(JSON.parse(localStorage.getItem('ig_id_map') || '{}')).length
// Reset: localStorage.removeItem('ig_id_map')

(function () {
  const save = (username, pk) => {
    if (!username || !pk) return;
    try {
      const map = JSON.parse(localStorage.getItem('ig_id_map') || '{}');
      if (!map[username]) {
        map[username] = String(pk);
        localStorage.setItem('ig_id_map', JSON.stringify(map));
      }
    } catch (e) {}
  };

  const scan = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (obj.username && obj.pk) save(obj.username, obj.pk);
    if (obj.username && obj.id) save(obj.username, obj.id);
    if (Array.isArray(obj)) obj.forEach(scan);
    else Object.values(obj).forEach(v => { if (typeof v === 'object') scan(v); });
  };

  const orig = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (...args) {
    this.addEventListener('load', function () {
      try { scan(JSON.parse(this.responseText)); } catch (e) {}
    });
    return orig.apply(this, args);
  };

  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    const clone = res.clone();
    clone.text().then(t => { try { scan(JSON.parse(t)); } catch (e) {} });
    return res;
  };

  const current = Object.keys(JSON.parse(localStorage.getItem('ig_id_map') || '{}')).length;
  console.log(`PK collector active. IDs collected so far: ${current}`);
  console.log('Browse Instagram normally — profiles, followers lists, explore, etc.');
})();
