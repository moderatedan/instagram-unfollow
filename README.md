# instagram-unfollow

Unfollow non-followers on Instagram using browser console scripts. No third-party apps, no login required beyond your existing session.

## How it works

Uses Instagram's internal API directly from your browser console. Reads your exported data to build the unfollow list, processes accounts one at a time with randomized delays to avoid rate limiting. Progress is saved to `localStorage` so you can stop and resume anytime.

## Setup

### 1. Download your Instagram data

1. Instagram → Settings → **Your activity** → **Download your information**
2. Select **JSON** format (not HTML)
3. Request the download — Instagram emails you a link (can take a few hours)
4. Download and extract the zip

You need two files:
- `connections/followers_and_following/following.json`
- `connections/followers_and_following/followers_1.json`

### 2. Collect user IDs — run `pk-collector.js` first

Instagram's export doesn't include numeric user IDs, which the API requires.

**Open the console:** `F12` → Console tab (Windows/Linux) or `Cmd+Option+J` (Mac)

> ⚠️ Instagram shows a self-XSS warning when you open the console. Ignore it — you're running your own code.

Paste `pk-collector.js` and press Enter. Leave the tab open and browse Instagram normally. Check progress anytime:
```javascript
Object.keys(JSON.parse(localStorage.getItem('ig_id_map') || '{}')).length
```

### 3. Run `unfollow.js`

1. Open `unfollow.js` in a text editor
2. Paste your `following.json` contents into `FOLLOWING_JSON`
3. Paste your `followers_1.json` contents into `FOLLOWERS_JSON`
4. Paste the whole script into the console

Check progress: `JSON.parse(localStorage.getItem('ig_unfollow_done') || '[]').length`

Re-paste anytime to resume — already-done accounts are skipped automatically.

## Common issues

**"To unfollow: 0"** — ID map empty. Run pk-collector and browse more, then re-run.

**Script stops mid-way** — Rate limited. Script auto-pauses 60s on 429. If persistent, wait 10–15 min and re-run.

**Console won't let me paste** — Type `allow pasting` in the console first (Chrome).

## localStorage keys

| Key | Contents |
|-----|----------|
| `ig_id_map` | `{ username: pk }` — built by pk-collector.js |
| `ig_unfollow_done` | `[username, ...]` — completed unfollows |

Reset progress: `localStorage.removeItem('ig_unfollow_done')`
Reset ID map: `localStorage.removeItem('ig_id_map')`
