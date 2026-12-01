// instagram-unfollow — Step 2: Unfollow Script
//
// Before running:
// 1. Download your Instagram data (Settings → Your activity → Download your information → JSON format)
// 2. Extract the zip
// 3. Paste the contents of following.json into FOLLOWING_JSON below
// 4. Paste the contents of followers_1.json into FOLLOWERS_JSON below
// 5. Paste this whole file into the console on instagram.com
//
// Resume anytime by re-pasting — progress is saved to localStorage.
// Check progress: JSON.parse(localStorage.getItem('ig_unfollow_done') || '[]').length
// Reset progress: localStorage.removeItem('ig_unfollow_done')

(async () => {

  // ── PASTE YOUR DATA BELOW ──────────────────────────────────────────────────

  const FOLLOWING_JSON = null; // paste following.json contents here

  const FOLLOWERS_JSON = null; // paste followers_1.json contents here

  // ──────────────────────────────────────────────────────────────────────────

  if (!FOLLOWING_JSON || !FOLLOWERS_JSON) {
    console.error('Fill in FOLLOWING_JSON and FOLLOWERS_JSON before running.');
    return;
  }

  const following = FOLLOWING_JSON.relationships_following.map(e => e.string_list_data[0].value);
  const followers = new Set(FOLLOWERS_JSON.map(e => e.string_list_data[0].value));

  const nonFollowers = following.filter(u => !followers.has(u));
  console.log(`Following: ${following.length} | Followers back: ${followers.size} | Non-followers: ${nonFollowers.length}`);

  let done = [];
  try { done = JSON.parse(localStorage.getItem('ig_unfollow_done') || '[]'); } catch (e) {}
  const doneSet = new Set(done);

  const idMap = JSON.parse(localStorage.getItem('ig_id_map') || '{}');

  const targets = nonFollowers.filter(u => !doneSet.has(u) && idMap[u]);
  const noId    = nonFollowers.filter(u => !doneSet.has(u) && !idMap[u]);

  console.log(`To unfollow: ${targets.length} | Missing ID (skipped): ${noId.length} | Already done: ${doneSet.size}`);
  if (noId.length > 0) console.log('Missing IDs — run pk-collector.js and browse more profiles, then re-run.');
  if (targets.length === 0) { console.log('Nothing to do.'); return; }

  const csrf = () => (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
  const wait = ms => new Promise(r => setTimeout(r, ms));

  for (const username of targets) {
    const userId = idMap[username];
    const r = await fetch(`/api/v1/friendships/destroy/${userId}/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-CSRFToken': csrf(),
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: '',
    });

    if (r.ok) {
      done.push(username);
      localStorage.setItem('ig_unfollow_done', JSON.stringify(done));
      console.log(`UNFOLLOWED: ${username} (${done.length} done)`);
    } else {
      console.log(`FAILED: ${username} — HTTP ${r.status}`);
      if (r.status === 429 || r.status === 400) {
        console.log('Rate limited — pausing 60s...');
        await wait(60000);
      }
    }
    await wait(3500 + Math.random() * 1500);
  }

  console.log(`ALL DONE — ${done.length} unfollowed total`);
})();
