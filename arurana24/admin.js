/* ==========================================================================
   /arurana24 Studio Controller — Edits data.js, saves local live previews,
   exports data.js, and commits updates directly to GitHub via PAT REST API.
   ========================================================================== */

import {
  PORTFOLIO_DATA,
  deepClone,
  deepMerge,
  getPortfolioData,
  hasPreviewDraft,
  savePreviewDraft,
  resetPreviewDraft,
  serializeDataJs,
  collectMediaRefs,
  resolveAsset,
  escapeHtml,
  slugify
} from '../data-store.js';

const GH_CFG_KEY = 'ankur_admin_gh_cfg_v1';
const GH_PAT_KEY = 'ankur_admin_gh_pat_v1';

// Default GitHub target — edit `repo` here (or in the login screen) to match your repository name
const DEFAULT_GH_CONFIG = {
  expectedLogin: 'arurana24',
  owner: 'arurana24',
  repo: '',
  branch: 'main',
  path: 'data.js',
  commitMessage: 'chore: update portfolio content via /arurana24',
  sha: '',
  rememberMode: 'session'
};

let state = getPortfolioData();
let activeTab = 'github';
let selectedProjectIdx = 0;
let selectedWritingIdx = 0;
let activeWidgetTab = 'order';
let activeSwitcherIdx = 0;
let ghStatus = { kind: '', text: '', commitUrl: '' };
let authSession = { authenticated: false, userLogin: '' };

const gateEl = document.getElementById('ad-gate');
const gateForm = document.getElementById('ad-gate-form');
const gateUser = document.getElementById('gate-user');
const gateOwner = document.getElementById('gate-owner');
const gateRepo = document.getElementById('gate-repo');
const gateBranch = document.getElementById('gate-branch');
const gatePath = document.getElementById('gate-path');
const gatePat = document.getElementById('gate-pat');
const gateRemember = document.getElementById('gate-remember');
const gateStatus = document.getElementById('gate-status');
const gateSubmitBtn = document.getElementById('gate-submit-btn');
const gatePatToggle = document.getElementById('gate-pat-toggle');
const gateThemeBtn = document.getElementById('gate-theme-btn');

const appShell = document.getElementById('ad-app');
const userPill = document.getElementById('ad-user-pill');
const logoutBtn = document.getElementById('ad-logout-btn');
const workspace = document.getElementById('ad-workspace');
const navBox = document.getElementById('ad-nav');
const draftPill = document.getElementById('ad-draft-pill');
const resetBtn = document.getElementById('ad-reset-btn');
const downloadBtn = document.getElementById('ad-download-btn');
const pushBtn = document.getElementById('ad-push-btn');
const themeBtn = document.getElementById('ad-theme-btn');
const toastEl = document.getElementById('ad-toast');

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

function inferGitHubPagesRepo() {
  const host = window.location.hostname || '';
  if (!host.endsWith('.github.io')) return '';
  const seg = window.location.pathname.split('/').filter(Boolean)[0] || '';
  return seg && seg !== 'arurana24' ? seg : host;
}

function loadGhConfig() {
  const inferred = DEFAULT_GH_CONFIG.repo || inferGitHubPagesRepo();
  const defaults = { ...DEFAULT_GH_CONFIG, repo: inferred };
  try {
    const raw = localStorage.getItem(GH_CFG_KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw);
    if (saved.repo === 'sam-dickie-site') saved.repo = inferred;
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

let ghCfg = loadGhConfig();

function saveGhConfig() {
  try { localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghCfg)); } catch {}
}

function getPat() {
  try {
    if (ghCfg.rememberMode === 'session') return sessionStorage.getItem(GH_PAT_KEY) || '';
    return localStorage.getItem(GH_PAT_KEY) || sessionStorage.getItem(GH_PAT_KEY) || '';
  } catch {
    return '';
  }
}

function setPat(token) {
  try {
    localStorage.removeItem(GH_PAT_KEY);
    sessionStorage.removeItem(GH_PAT_KEY);
    if (!token) return;
    if (ghCfg.rememberMode === 'session') sessionStorage.setItem(GH_PAT_KEY, token);
    else localStorage.setItem(GH_PAT_KEY, token);
  } catch {}
}

function persistDraft() {
  savePreviewDraft(state);
  updateTopStatus();
}

function updateTopStatus() {
  const isDraft = hasPreviewDraft();
  if (draftPill) {
    draftPill.textContent = isDraft ? 'Preview Draft active' : 'Saved data.js';
    draftPill.classList.toggle('is-draft', isDraft);
  }
  if (resetBtn) resetBtn.disabled = !isDraft;
}

function downloadDataJs() {
  const code = serializeDataJs(state);
  const blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.js';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Downloaded updated data.js');
}

/* ---------- UTF-8 Safe Base64 Helpers for GitHub Contents API ---------- */
function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const clean = b64.replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function ghHeaders(pat) {
  return {
    Authorization: `Bearer ${pat}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
}

function ghEndpoint() {
  const cleanPath = (ghCfg.path || 'data.js').replace(/^\/+/, '');
  const encodedPath = cleanPath.split('/').map(encodeURIComponent).join('/');
  return `https://api.github.com/repos/${encodeURIComponent(ghCfg.owner.trim())}/${encodeURIComponent(ghCfg.repo.trim())}/contents/${encodedPath}`;
}

async function fetchGitHubFile({ loadContent = false } = {}) {
  const pat = getPat().trim();
  if (!pat) throw new Error('Enter a GitHub Personal Access Token (PAT) first.');
  if (!ghCfg.owner.trim() || !ghCfg.repo.trim() || !ghCfg.path.trim()) {
    throw new Error('GitHub Owner, Repo Name, and Path to data.js are required.');
  }

  const branch = encodeURIComponent((ghCfg.branch || 'main').trim());
  const res = await fetch(`${ghEndpoint()}?ref=${branch}`, {
    headers: ghHeaders(pat),
    cache: 'no-store'
  });

  if (res.status === 404) {
    return { exists: false, sha: '', content: '' };
  }
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || `GitHub API error (${res.status})`);
  }

  ghCfg.sha = payload.sha || '';
  saveGhConfig();

  let decoded = '';
  if (loadContent && payload.content) {
    decoded = fromBase64Utf8(payload.content);
  }
  return { exists: true, sha: payload.sha || '', content: decoded };
}

async function extractPortfolioObject(sourceText) {
  const trimmed = sourceText.trim();
  if (trimmed.startsWith('{')) return JSON.parse(trimmed);
  try {
    const match = trimmed.match(/export\s+const\s+PORTFOLIO_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*export\s+default\s+PORTFOLIO_DATA\s*;?/);
    if (match) return JSON.parse(match[1]);
  } catch {}
  const blob = new Blob([sourceText], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    const mod = await import(blobUrl);
    if (mod.PORTFOLIO_DATA) return mod.PORTFOLIO_DATA;
    if (mod.default) return mod.default;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
  throw new Error('Could not parse PORTFOLIO_DATA from data.js.');
}

async function pullDataFromGitHub() {
  ghStatus = { kind: '', text: 'Fetching latest data.js from GitHub…', commitUrl: '' };
  render();
  try {
    const file = await fetchGitHubFile({ loadContent: true });
    if (!file.exists) throw new Error(`File "${ghCfg.path}" was not found on branch "${ghCfg.branch}".`);
    const parsed = await extractPortfolioObject(file.content);
    state = deepMerge(PORTFOLIO_DATA, parsed);
    persistDraft();
    ghStatus = { kind: 'ok', text: `Loaded data.js from GitHub (SHA: ${file.sha.slice(0, 8)}…).`, commitUrl: '' };
    showToast('Pulled latest data.js from GitHub');
  } catch (err) {
    ghStatus = { kind: 'err', text: `Pull failed: ${err.message}`, commitUrl: '' };
  }
  render();
}

async function pushDataToGitHub() {
  const pat = getPat().trim();
  if (!pat) {
    activeTab = 'github';
    ghStatus = { kind: 'err', text: 'Enter your GitHub PAT before pushing to GitHub.', commitUrl: '' };
    renderNav();
    render();
    showToast('GitHub PAT required');
    return;
  }

  if (pushBtn) { pushBtn.disabled = true; pushBtn.textContent = 'Pushing…'; }
  ghStatus = { kind: '', text: 'Fetching current SHA & committing data.js to GitHub…', commitUrl: '' };
  if (activeTab === 'github') render();

  try {
    const meta = await fetchGitHubFile({ loadContent: false });
    const serialized = serializeDataJs(state);
    const body = {
      message: (ghCfg.commitMessage || 'chore: update portfolio data via /arurana24').trim(),
      content: toBase64Utf8(serialized),
      branch: (ghCfg.branch || 'main').trim()
    };
    if (meta.exists && meta.sha) body.sha = meta.sha;

    const res = await fetch(ghEndpoint(), {
      method: 'PUT',
      headers: ghHeaders(pat),
      body: JSON.stringify(body)
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.message || `GitHub commit failed (${res.status})`);
    }

    const newSha = payload.content?.sha || '';
    ghCfg.sha = newSha;
    saveGhConfig();

    const commitSha = payload.commit?.sha ? payload.commit.sha.slice(0, 7) : 'ok';
    const commitUrl = payload.commit?.html_url || '';
    ghStatus = {
      kind: 'ok',
      text: `Committed data.js to ${ghCfg.owner}/${ghCfg.repo}@${ghCfg.branch}\nCommit: ${commitSha} · New file SHA: ${newSha}`,
      commitUrl
    };
    showToast('Committed data.js to GitHub');
  } catch (err) {
    ghStatus = { kind: 'err', text: `Push failed: ${err.message}`, commitUrl: '' };
    showToast('GitHub push failed');
  } finally {
    if (pushBtn) { pushBtn.disabled = false; pushBtn.textContent = 'Push to GitHub'; }
    if (activeTab === 'github') render();
  }
}

/* ---------- Path Getter / Setter Helpers ---------- */
function getAt(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function setAt(obj, path, value) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
}

function arrayMove(arr, idx, dir) {
  const next = idx + dir;
  if (!Array.isArray(arr) || next < 0 || next >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(next, 0, item);
}

/* ---------- Reusable Field Builders (Bind without full re-render on keystroke) ---------- */
/* ---------- Auth Gate Verification (Login + PAT required before editing) ---------- */
function setGateStatus(kind, msg) {
  if (!gateStatus) return;
  gateStatus.hidden = !msg;
  gateStatus.textContent = msg || '';
  gateStatus.className = `ad-log${kind === 'ok' ? ' is-ok' : kind === 'err' ? ' is-err' : ''}`;
}

function applyAuthView() {
  const unlocked = authSession.authenticated;
  if (gateEl) gateEl.hidden = unlocked;
  if (appShell) appShell.hidden = !unlocked;
  if (userPill && authSession.userLogin) {
    userPill.textContent = `@${authSession.userLogin}`;
  }
  if (unlocked) {
    render();
  } else {
    populateGateFields();
  }
}

function populateGateFields() {
  if (gateUser) gateUser.value = ghCfg.expectedLogin || DEFAULT_GH_CONFIG.expectedLogin;
  if (gateOwner) gateOwner.value = ghCfg.owner || DEFAULT_GH_CONFIG.owner;
  if (gateRepo) gateRepo.value = ghCfg.repo || DEFAULT_GH_CONFIG.repo;
  if (gateBranch) gateBranch.value = ghCfg.branch || DEFAULT_GH_CONFIG.branch;
  if (gatePath) gatePath.value = ghCfg.path || DEFAULT_GH_CONFIG.path;
  if (gateRemember) gateRemember.value = ghCfg.rememberMode || DEFAULT_GH_CONFIG.rememberMode;
  if (gatePat) gatePat.value = getPat();
}

async function verifyAndUnlock({ expectedLogin, owner, repo, branch, path, pat, rememberMode }) {
  const cleanPat = (pat || '').trim();
  const cleanUser = (expectedLogin || '').trim();
  const cleanOwner = (owner || '').trim();
  const cleanRepo = (repo || '').trim();
  if (!cleanPat || !cleanUser || !cleanOwner || !cleanRepo) {
    throw new Error('GitHub username, repo owner, repo name, and PAT are all required.');
  }

  // 1) Verify PAT identity via GitHub /user
  const userRes = await fetch('https://api.github.com/user', {
    headers: ghHeaders(cleanPat),
    cache: 'no-store'
  });
  const userJson = await userRes.json().catch(() => ({}));
  if (!userRes.ok || !userJson.login) {
    throw new Error(userJson.message || 'Invalid or expired GitHub PAT.');
  }
  if (userJson.login.toLowerCase() !== cleanUser.toLowerCase()) {
    throw new Error(`Token belongs to "@${userJson.login}", not "${cleanUser}".`);
  }

  // 2) Verify repository access and write (push) permission
  const repoRes = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}`,
    { headers: ghHeaders(cleanPat), cache: 'no-store' }
  );
  const repoJson = await repoRes.json().catch(() => ({}));
  if (!repoRes.ok) {
    throw new Error(repoJson.message || `Cannot access ${cleanOwner}/${cleanRepo} (${repoRes.status}).`);
  }
  if (repoJson.permissions && repoJson.permissions.push === false) {
    throw new Error(`Signed in as @${userJson.login}, but this PAT lacks write ("push") permission for ${cleanOwner}/${cleanRepo}. Grant Contents: Read and write.`);
  }

  ghCfg.expectedLogin = userJson.login;
  ghCfg.owner = cleanOwner;
  ghCfg.repo = cleanRepo;
  ghCfg.branch = (branch || 'main').trim();
  ghCfg.path = (path || 'data.js').trim();
  ghCfg.rememberMode = rememberMode || 'session';
  saveGhConfig();
  setPat(cleanPat);

  // 3) Check remote data.js SHA cleanly (non-fatal if initial file not yet pushed)
  let fileInfo = '';
  try {
    const file = await fetchGitHubFile({ loadContent: false });
    fileInfo = file.exists
      ? `Signed in as @${userJson.login} · Remote ${ghCfg.path} SHA: ${file.sha}`
      : `Signed in as @${userJson.login} · "${ghCfg.path}" will be created on first Push.`;
  } catch (err) {
    fileInfo = `Signed in as @${userJson.login} (${err.message})`;
  }

  authSession = { authenticated: true, userLogin: userJson.login };
  ghStatus = { kind: 'ok', text: fileInfo, commitUrl: '' };
  applyAuthView();
}

function fieldText(label, path, { type = 'text', placeholder = '', multiline = false, code = false } = {}) {
  const val = getAt(state, path) ?? '';
  const input = multiline
    ? `<textarea class="${code ? 'ad-code' : ''}" data-path="${escapeHtml(path)}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(String(val))}</textarea>`
    : `<input type="${escapeHtml(type)}" data-path="${escapeHtml(path)}" value="${escapeHtml(String(val))}" placeholder="${escapeHtml(placeholder)}">`;
  return `<div class="ad-field"><label>${escapeHtml(label)}</label>${input}</div>`;
}

function fieldCsvLines(label, path, { multiline = false, placeholder = '' } = {}) {
  const arr = getAt(state, path);
  const str = Array.isArray(arr) ? arr.join(multiline ? '\n' : ', ') : '';
  return `<div class="ad-field"><label>${escapeHtml(label)}</label><textarea data-array-path="${escapeHtml(path)}" data-sep="${multiline ? 'line' : 'comma'}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(str)}</textarea></div>`;
}

function fieldLinesObjectsHtml(label, path) {
  const arr = getAt(state, path);
  const str = Array.isArray(arr) ? arr.join('\n\n') : '';
  return `<div class="ad-field"><label>${escapeHtml(label)} (blank line separates paragraphs)</label><textarea data-paras-path="${escapeHtml(path)}">${escapeHtml(str)}</textarea></div>`;
}

/* ---------- Tab 1: GitHub PAT Sync & Raw Inspector ---------- */
function renderGitHubTab() {
  const pat = getPat();
  const statusCls = ghStatus.kind === 'ok' ? 'ad-log is-ok' : ghStatus.kind === 'err' ? 'ad-log is-err' : 'ad-log';
  const rawPreview = serializeDataJs(state);

  return `
    <div class="ad-header">
      <div>
        <h1>GitHub PAT Sync &amp; data.js</h1>
        <p>Edit cleanly below, preview immediately in your browser, and commit directly to GitHub without Supabase.</p>
      </div>
    </div>

    <section class="ad-card">
      <div class="ad-card-head">
        <h2>GitHub Repository Settings</h2>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" id="gh-test-btn">Test Connection &amp; Fetch SHA</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" id="gh-pull-btn">Pull Live data.js</button>
          <button type="button" class="ad-btn ad-btn--primary ad-btn--sm" id="gh-push-inline-btn">Save &amp; Push data.js to GitHub</button>
        </div>
      </div>

      <div class="ad-grid-2">
        <div class="ad-field"><label>GitHub Owner / Username</label><input type="text" id="gh-owner" value="${escapeHtml(ghCfg.owner)}" placeholder="arurana24"></div>
        <div class="ad-field"><label>Repository Name</label><input type="text" id="gh-repo" value="${escapeHtml(ghCfg.repo)}" placeholder="your-repo-name"></div>
        <div class="ad-field"><label>Branch</label><input type="text" id="gh-branch" value="${escapeHtml(ghCfg.branch)}" placeholder="main"></div>
        <div class="ad-field"><label>Path to data.js in Repo</label><input type="text" id="gh-path" value="${escapeHtml(ghCfg.path)}" placeholder="data.js"></div>
      </div>

      <div class="ad-grid-2">
        <div class="ad-field">
          <label>GitHub Personal Access Token (PAT — stored in browser only, never in code)</label>
          <div style="display:flex;gap:8px;">
            <input type="password" id="gh-pat" value="${escapeHtml(pat)}" placeholder="github_pat_... or ghp_..." autocomplete="off">
            <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" id="gh-pat-toggle">Show</button>
            <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" id="gh-pat-clear">Clear</button>
          </div>
        </div>
        <div class="ad-field">
          <label>Commit Message</label>
          <input type="text" id="gh-msg" value="${escapeHtml(ghCfg.commitMessage)}">
        </div>
      </div>

      <div class="ad-grid-2">
        <div class="ad-field">
          <label>Token Persistence in This Browser</label>
          <select id="gh-remember">
            <option value="local"${ghCfg.rememberMode === 'local' ? ' selected' : ''}>Remember in localStorage (this browser)</option>
            <option value="session"${ghCfg.rememberMode === 'session' ? ' selected' : ''}>Session only (clears when tab closes)</option>
          </select>
        </div>
        <div class="ad-field">
          <label>Last Known Remote File SHA</label>
          <input type="text" readonly value="${escapeHtml(ghCfg.sha || 'Not fetched yet')}">
        </div>
      </div>

      <div class="${statusCls}">
        ${escapeHtml(ghStatus.text || 'Ready. Click "Test Connection & Fetch SHA" or "Push to GitHub" once your PAT is entered.')}
        ${ghStatus.commitUrl ? `\nCommit URL: ${escapeHtml(ghStatus.commitUrl)}` : ''}
      </div>

      <p class="ad-muted"><strong>PAT setup:</strong> GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens → select this repository → Permissions → Repository permissions → <strong>Contents: Read and write</strong>.</p>
    </section>

    <section class="ad-card">
      <div class="ad-card-head">
        <h2>JSON / data.js Backup &amp; Inspector</h2>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" id="ad-copy-code">Copy data.js Code</button>
          <label class="ad-btn ad-btn--soft ad-btn--sm" style="cursor:pointer;">Import JSON / data.js<input type="file" id="ad-import-file" accept=".js,.json" hidden></label>
        </div>
      </div>
      <div class="ad-field">
        <label>Generated data.js Output (${Math.round(rawPreview.length / 1024)} KB)</label>
        <textarea class="ad-code" readonly>${escapeHtml(rawPreview)}</textarea>
      </div>
    </section>
  `;
}

/* ---------- Tab 2: Site Copy, Nav, Intro & Global Notifications ---------- */
function renderSiteTab() {
  const navRows = (state.site.navLinks || []).map((n, i) => `
    <div class="ad-list-item">
      <div class="ad-grid-2">
        ${fieldText(`Nav Label #${i + 1}`, `site.navLinks.${i}.label`)}
        ${fieldText(`Href #${i + 1}`, `site.navLinks.${i}.href`)}
      </div>
    </div>`).join('');

  return `
    <div class="ad-header">
      <div><h1>Site Copy, Navigation &amp; Home Intro</h1><p>Identity copy, SEO titles, intro tile headline/paragraphs, thought cycler, and site notifications.</p></div>
    </div>

    <section class="ad-card">
      <h2>Global Identity &amp; Controls</h2>
      <div class="ad-grid-3">
        ${fieldText('Full Name', 'site.name')}
        ${fieldText('Short Name', 'site.shortName')}
        ${fieldText('Primary Email', 'site.email', { type: 'email' })}
        ${fieldText('Primary Avatar Photo', 'site.avatarPhoto')}
        ${fieldText('Pixel Avatar', 'site.avatarPixel')}
        ${fieldText('Social OG Image', 'site.ogImage')}
        ${fieldText('Home Search Placeholder', 'site.searchPlaceholderHome')}
        ${fieldText('Subpage Search Placeholder', 'site.searchPlaceholderSub')}
        ${fieldText('Spotlight Hint', 'site.searchHint')}
      </div>
      <div class="ad-grid-3">
        ${fieldText('Edit Layout Button', 'site.homeControls.editLabel')}
        ${fieldText('Replay Gargantua Button', 'site.homeControls.replayLabel')}
        ${fieldText('Reset Board Button', 'site.homeControls.resetLabel')}
      </div>
    </section>

    <section class="ad-card">
      <h2>Intro Bento Tile Headline &amp; Bio</h2>
      <div class="ad-grid-2">
        ${fieldText('Line 1 White Word', 'widgets.intro.line1Prefix')}
        ${fieldText('Line 1 Gray Copy', 'widgets.intro.line1Muted')}
        ${fieldText('Line 2 Gray Copy', 'widgets.intro.line2')}
        ${fieldText('Line 3 White Focus', 'widgets.intro.line3')}
      </div>
      ${fieldLinesObjectsHtml('Intro Paragraphs (HTML links supported)', 'widgets.intro.paragraphsHtml')}
      <div class="ad-grid-2">
        ${fieldText('Initial Thought Pill Text', 'widgets.intro.initialThought')}
        ${fieldCsvLines('Thought Cycler Lines (1 per line)', 'widgets.intro.thoughts', { multiline: true })}
      </div>
    </section>

    <section class="ad-card">
      <h2>Navigation Links</h2>
      <div class="ad-list">${navRows}</div>
    </section>

    <section class="ad-card">
      <h2>Page SEO Titles &amp; Descriptions</h2>
      <div class="ad-grid-2">
        ${fieldText('Home Title', 'site.pagesMeta.home.title')}
        ${fieldText('Home Description', 'site.pagesMeta.home.description')}
        ${fieldText('About Title', 'site.pagesMeta.about.title')}
        ${fieldText('About Description', 'site.pagesMeta.about.description')}
        ${fieldText('Writing Title', 'site.pagesMeta.writing.title')}
        ${fieldText('Writing Description', 'site.pagesMeta.writing.description')}
        ${fieldText('Projects Title', 'site.pagesMeta.projects.title')}
        ${fieldText('Projects Description', 'site.pagesMeta.projects.description')}
      </div>
    </section>

    <section class="ad-card">
      <h2>Contextual Site Notifications (Apple Banner)</h2>
      <div class="ad-grid-2">
        ${fieldText('Banner Avatar Image', 'notifications.avatarImg')}
        ${fieldText('LinkedIn Nudge URL', 'notifications.linkedInUrl')}
        ${fieldText('Scroll Music Title', 'notifications.scrollMusic.title')}
        ${fieldText('Scroll Music Body', 'notifications.scrollMusic.text')}
        ${fieldText('About Nudge Title', 'notifications.aboutNudge.title')}
        ${fieldText('About Nudge Body', 'notifications.aboutNudge.text')}
        ${fieldText('Projects Nudge Title', 'notifications.projectsNudge.title')}
        ${fieldText('Projects Nudge Body', 'notifications.projectsNudge.text')}
        ${fieldText('Writing Nudge Title', 'notifications.writingNudge.title')}
        ${fieldText('Writing Nudge Body', 'notifications.writingNudge.text')}
        ${fieldText('Vibe Check Title', 'notifications.vibeCheck.title')}
        ${fieldText('Vibe Check Body', 'notifications.vibeCheck.text')}
      </div>
    </section>
  `;
}

/* ---------- Tab 3: Horizon Tour (Black Hole Phase 1 + Phase 2) ---------- */
function renderHorizonTab() {
  const cards = state.horizon.cards || [];
  const cardsHtml = cards.map((c, i) => `
    <div class="ad-list-item">
      <div class="ad-card-head">
        <strong>#${i + 1} · ${escapeHtml(c.kind)} ${c.app ? `(${escapeHtml(c.app)})` : c.user ? `(${escapeHtml(c.user)})` : ''}</strong>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="horizon.cards" data-idx="${i}">↑</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="horizon.cards" data-idx="${i}">↓</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="dup" data-arr="horizon.cards" data-idx="${i}">Duplicate</button>
          <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="horizon.cards" data-idx="${i}">Delete</button>
        </div>
      </div>
      <div class="ad-grid-3">
        <div class="ad-field"><label>Kind</label>
          <select data-path="horizon.cards.${i}.kind" data-rerender="1">
            ${['wa', 'slack', 'ig', 'fb', 'notif', 'tab', 'pill', 'reel', 'app_tile', 'win'].map(k => `<option value="${k}"${c.kind === k ? ' selected' : ''}>${k}</option>`).join('')}
          </select>
        </div>
        ${fieldText('App / Header Label', `horizon.cards.${i}.app`)}
        ${fieldText('Icon (wa/slack/ig/fb/mail/cal/doc/aero/product)', `horizon.cards.${i}.icon`)}
        ${fieldText('Card Text / Message', `horizon.cards.${i}.text`)}
        ${fieldText('Subtext (for tab/pill)', `horizon.cards.${i}.sub`)}
        ${fieldText('Reel User / Tone', c.kind === 'reel' ? `horizon.cards.${i}.user` : `horizon.cards.${i}.tone`)}
      </div>
      ${c.kind === 'reel' ? `
        <div class="ad-grid-3">
          ${fieldText('Reel Caption', `horizon.cards.${i}.caption`)}
          ${fieldText('Reel Image Path', `horizon.cards.${i}.src`)}
          ${fieldText('Creator Avatar Path', `horizon.cards.${i}.avatar`)}
        </div>` : ''}
    </div>`).join('');

  return `
    <div class="ad-header">
      <div><h1>Horizon Black Hole Intro</h1><p>Edit the Phase 2 pivot statement, cue labels, audio preview URL, and all Phase 1 floating cards.</p></div>
    </div>

    <section class="ad-card">
      <h2>Phase 2 Transition Screen &amp; Controls</h2>
      <div class="ad-grid-3">
        ${fieldText('Top Eyebrow (Kicker)', 'horizon.copy.kicker')}
        ${fieldText('Line 1', 'horizon.copy.line1')}
        ${fieldText('Line 2 Prefix', 'horizon.copy.line2Prefix')}
        ${fieldText('Line 2 Bold Highlight', 'horizon.copy.line2Highlight')}
        ${fieldText('Line 2 Suffix', 'horizon.copy.line2Suffix')}
        ${fieldText('Bottom Scroll Cue', 'horizon.copy.cue')}
        ${fieldText('Explore / Skip Label', 'horizon.copy.skipLabel')}
        ${fieldText('Replay Gargantua Label', 'horizon.copy.replayLabel')}
        ${fieldText('Audio Stream URL', 'horizon.audioUrl')}
      </div>
    </section>

    <section class="ad-card">
      <div class="ad-card-head">
        <h2>Phase 1 Floating Cards (${cards.length})</h2>
        <button type="button" class="ad-btn ad-btn--primary ad-btn--sm" data-arr-act="add-hz">+ Add Card</button>
      </div>
      <div class="ad-list">${cardsHtml}</div>
    </section>
  `;
}

/* ---------- Tab 4: About Me ---------- */
function renderAboutTab() {
  const tl = state.about.timeline?.items || [];
  const tlHtml = tl.map((item, i) => `
    <div class="ad-list-item">
      <div class="ad-card-head">
        <strong>${escapeHtml(item.role || 'Role')} · ${escapeHtml(item.company || '')}</strong>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="about.timeline.items" data-idx="${i}">↑</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="about.timeline.items" data-idx="${i}">↓</button>
          <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="about.timeline.items" data-idx="${i}">Delete</button>
        </div>
      </div>
      <div class="ad-grid-3">
        ${fieldText('ID', `about.timeline.items.${i}.id`)}
        ${fieldText('Date Range', `about.timeline.items.${i}.dateRange`)}
        ${fieldText('ISO Month', `about.timeline.items.${i}.datetime`)}
        ${fieldText('Role / Degree', `about.timeline.items.${i}.role`)}
        ${fieldText('Organization', `about.timeline.items.${i}.company`)}
        ${fieldText('Org URL (optional)', `about.timeline.items.${i}.companyUrl`)}
        ${fieldText('Location / Team', `about.timeline.items.${i}.location`)}
      </div>
      ${fieldLinesObjectsHtml('Expandable Detail Paragraphs (HTML links supported)', `about.timeline.items.${i}.detailsHtml`)}
    </div>`).join('');

  return `
    <div class="ad-header">
      <div><h1>About Me (/about/)</h1><p>Edit the Notes window bio, background quote, traits, current focus, skills checklist, and timeline.</p></div>
    </div>

    <section class="ad-card">
      <h2>Header, Profile &amp; Intro</h2>
      <div class="ad-grid-3">
        ${fieldText('Window Title', 'about.appTitle')}
        ${fieldText('Folder Title', 'about.folderName')}
        ${fieldText('Location Badge', 'about.locationBadge')}
        ${fieldText('Eyebrow', 'about.eyebrow')}
        ${fieldText('Main Headline', 'about.headline')}
        ${fieldText('Lede Line', 'about.lede')}
        ${fieldText('Profile Image Path', 'about.profileAvatar')}
        ${fieldText('Sidebar Avatar Path', 'about.accountAvatar')}
        ${fieldText('Footer Email', 'about.footer.email')}
      </div>
      ${fieldLinesObjectsHtml('Intro Paragraphs', 'about.introParagraphsHtml')}
      ${fieldText('Footer Prompt', 'about.footer.prompt')}
    </section>

    <section class="ad-card">
      <h2>Background, Interests &amp; Current Focus</h2>
      <div class="ad-grid-2">
        ${fieldText('Background Heading', 'about.background.heading')}
        ${fieldText('Pull Quote', 'about.background.quote')}
      </div>
      ${fieldLinesObjectsHtml('Background Paragraphs', 'about.background.paragraphsHtml')}
      <div class="ad-grid-2">
        ${fieldText('Interests Heading', 'about.interests.heading')}
        ${fieldCsvLines('Core Trait Tags (comma-separated)', 'about.interests.tags')}
      </div>
      ${fieldText('Interests Lead HTML', 'about.interests.introHtml', { multiline: true })}
      ${fieldText('Interests Closing HTML', 'about.interests.closingHtml', { multiline: true })}
      ${fieldText('Current Focus Heading', 'about.currentFocus.heading')}
      ${fieldLinesObjectsHtml('Current Focus Paragraphs', 'about.currentFocus.paragraphsHtml')}
    </section>

    <section class="ad-card">
      <h2>Skills &amp; Credentials</h2>
      ${fieldText('Skills Heading', 'about.skills.heading')}
      ${fieldCsvLines('Skills Checklist Items (1 per line)', 'about.skills.items', { multiline: true })}
    </section>

    <section class="ad-card">
      <div class="ad-card-head">
        <h2>Experience &amp; Education Timeline (${tl.length})</h2>
        <button type="button" class="ad-btn ad-btn--primary ad-btn--sm" data-arr-act="add-tl">+ Add Timeline Item</button>
      </div>
      <div class="ad-list">${tlHtml}</div>
    </section>
  `;
}

/* ---------- Tab 5: Projects CRUD ---------- */
function renderProjectsTab() {
  const list = state.projects || [];
  if (selectedProjectIdx >= list.length) selectedProjectIdx = Math.max(0, list.length - 1);
  const p = list[selectedProjectIdx];

  const masterList = list.map((item, i) => `
    <button type="button" class="ad-master-item${i === selectedProjectIdx ? ' is-selected' : ''}" data-select-proj="${i}">
      <strong>${escapeHtml(item.name || item.title || `Project #${i + 1}`)}</strong>
      <small>${escapeHtml(item.slug || '')} · ${escapeHtml(item.cardType || 'band')}</small>
    </button>`).join('');

  const detailEditor = p ? `
    <section class="ad-card">
      <div class="ad-card-head">
        <h2>Editing: ${escapeHtml(p.name || p.title)}</h2>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="projects" data-idx="${selectedProjectIdx}">Move Up</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="projects" data-idx="${selectedProjectIdx}">Move Down</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="dup-proj" data-idx="${selectedProjectIdx}">Duplicate</button>
          <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="projects" data-idx="${selectedProjectIdx}">Delete</button>
        </div>
      </div>

      <div class="ad-grid-3">
        ${fieldText('Short App Name', `projects.${selectedProjectIdx}.name`)}
        ${fieldText('Slug', `projects.${selectedProjectIdx}.slug`)}
        ${fieldText('Card Type', `projects.${selectedProjectIdx}.cardType`)}
        ${fieldText('Story Card Headline', `projects.${selectedProjectIdx}.title`)}
        ${fieldText('Eyebrow Label', `projects.${selectedProjectIdx}.eyebrow`)}
        ${fieldText('Strip Subtitle', `projects.${selectedProjectIdx}.stripSubtitle`)}
        ${fieldText('Detail Page Subtitle', `projects.${selectedProjectIdx}.subtitle`)}
        ${fieldText('Detail Tech Meta', `projects.${selectedProjectIdx}.meta`)}
        ${fieldText('Route URL (/projects/...)', `projects.${selectedProjectIdx}.url`)}
      </div>

      <div class="ad-grid-3">
        <div class="ad-field">
          <label>Card Image Preview + Path</label>
          <div style="display:flex;gap:8px;align-items:center;">
            <img class="ad-media-thumb" src="${resolveAsset(p.image)}" alt="" onerror="this.style.opacity='0.2'">
            <input type="text" data-path="projects.${selectedProjectIdx}.image" value="${escapeHtml(p.image || '')}">
          </div>
        </div>
        ${fieldText('Preview Window Domain', `projects.${selectedProjectIdx}.previewDomain`)}
        ${fieldText('CTA Button Text', `projects.${selectedProjectIdx}.ctaLabel`)}
        ${fieldText('Icon Monogram Text', `projects.${selectedProjectIdx}.icon.text`)}
        ${fieldText('Icon Image Path (optional)', `projects.${selectedProjectIdx}.icon.img`)}
        ${fieldText('Icon Bg / Ink (e.g. #172724)', `projects.${selectedProjectIdx}.icon.bg`)}
      </div>

      <div class="ad-grid-2">
        ${fieldCsvLines('Tags (comma-separated)', `projects.${selectedProjectIdx}.tags`)}
        ${fieldText('Section Heading', `projects.${selectedProjectIdx}.sectionHeading`)}
      </div>

      <div class="ad-card-head">
        <h3>Action Links (${(p.actions || []).length})</h3>
        <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-proj-act" data-idx="${selectedProjectIdx}">+ Add Link</button>
      </div>
      <div class="ad-list">
        ${(p.actions || []).map((a, ai) => `
          <div class="ad-list-item">
            <div class="ad-grid-3">
              ${fieldText('Label', `projects.${selectedProjectIdx}.actions.${ai}.label`)}
              ${fieldText('Href', `projects.${selectedProjectIdx}.actions.${ai}.href`)}
              <div class="ad-row-actions" style="align-self:end;">
                <label class="ad-check"><input type="checkbox" data-bool-path="projects.${selectedProjectIdx}.actions.${ai}.primary"${a.primary ? ' checked' : ''}> Primary</label>
                <label class="ad-check"><input type="checkbox" data-bool-path="projects.${selectedProjectIdx}.actions.${ai}.external"${a.external ? ' checked' : ''}> External</label>
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="projects.${selectedProjectIdx}.actions" data-idx="${ai}">Remove</button>
              </div>
            </div>
          </div>`).join('')}
      </div>

      <div class="ad-card-head">
        <h3>Metrics / Facts Grid (${(p.facts || []).length})</h3>
        <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-proj-fact" data-idx="${selectedProjectIdx}">+ Add Metric</button>
      </div>
      <div class="ad-list">
        ${(p.facts || []).map((f, fi) => `
          <div class="ad-list-item">
            <div class="ad-grid-3">
              ${fieldText('Label', `projects.${selectedProjectIdx}.facts.${fi}.label`)}
              ${fieldText('Value', `projects.${selectedProjectIdx}.facts.${fi}.value`)}
              <div style="display:flex;gap:8px;align-items:flex-end;">
                ${fieldText('Subnote', `projects.${selectedProjectIdx}.facts.${fi}.note`)}
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="projects.${selectedProjectIdx}.facts" data-idx="${fi}">×</button>
              </div>
            </div>
          </div>`).join('')}
      </div>

      <div class="ad-grid-2">
        ${fieldText('Left Column HTML', `projects.${selectedProjectIdx}.leftHtml`, { multiline: true, code: true })}
        ${fieldText('Right Column HTML', `projects.${selectedProjectIdx}.rightHtml`, { multiline: true, code: true })}
      </div>

      <div class="ad-grid-3">
        ${fieldText('Callout Box Title', `projects.${selectedProjectIdx}.callout.title`)}
        ${fieldText('Callout Badge', `projects.${selectedProjectIdx}.callout.badge`)}
        ${fieldText('Callout HTML Body', `projects.${selectedProjectIdx}.callout.bodyHtml`, { multiline: true })}
      </div>
    </section>` : '<section class="ad-card"><p class="ad-muted">No projects yet. Click "+ Add Project".</p></section>';

  return `
    <div class="ad-header">
      <div><h1>Projects (${list.length})</h1><p>Add, edit, duplicate, reorder, or delete projects and detail breakdowns.</p></div>
      <button type="button" class="ad-btn ad-btn--primary" data-arr-act="add-proj">+ Add Project</button>
    </div>

    <div class="ad-split">
      <div class="ad-card">
        <div class="ad-list">${masterList}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${detailEditor}
        <section class="ad-card">
          <h2>Projects Page Header &amp; Work Rows</h2>
          <div class="ad-grid-3">
            ${fieldText('Page Eyebrow', 'projectsPage.eyebrow')}
            ${fieldText('Page Title', 'projectsPage.title')}
            ${fieldText('Header Avatar', 'projectsPage.avatarImg')}
            ${fieldText('Work Section Heading', 'projectsPage.workSection.heading')}
            ${fieldText('Experiments Eyebrow', 'projectsPage.experimentsCard.eyebrow')}
            ${fieldText('Experiments Title', 'projectsPage.experimentsCard.title')}
          </div>
          <div class="ad-list">
            ${(state.projectsPage.workSection?.rows || []).map((r, ri) => `
              <div class="ad-list-item">
                <div class="ad-grid-3">
                  ${fieldText('Company', `projectsPage.workSection.rows.${ri}.company`)}
                  ${fieldText('Role / Period', `projectsPage.workSection.rows.${ri}.subtitle`)}
                  ${fieldText('Href', `projectsPage.workSection.rows.${ri}.href`)}
                </div>
              </div>`).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

/* ---------- Tab 6: Writings CRUD ---------- */
function renderWritingsTab() {
  const list = state.writings || [];
  if (selectedWritingIdx >= list.length) selectedWritingIdx = Math.max(0, list.length - 1);
  const w = list[selectedWritingIdx];

  const masterList = list.map((item, i) => `
    <button type="button" class="ad-master-item${i === selectedWritingIdx ? ' is-selected' : ''}" data-select-wr="${i}">
      <strong>${escapeHtml(item.title || `Writing #${i + 1}`)}</strong>
      <small>${escapeHtml(item.dateDisplay || item.shortDate || '')} · ${escapeHtml(item.layout || 'card')}</small>
    </button>`).join('');

  const topics = w?.topics || [];
  const topicCheck = (key, label) => `<label class="ad-check"><input type="checkbox" data-wr-topic="${key}" data-idx="${selectedWritingIdx}"${topics.includes(key) ? ' checked' : ''}> ${label}</label>`;

  const editor = w ? `
    <section class="ad-card">
      <div class="ad-card-head">
        <h2>Editing: ${escapeHtml(w.title)}</h2>
        <div class="ad-row-actions">
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="writings" data-idx="${selectedWritingIdx}">Move Up</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="writings" data-idx="${selectedWritingIdx}">Move Down</button>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="dup-wr" data-idx="${selectedWritingIdx}">Duplicate</button>
          <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="writings" data-idx="${selectedWritingIdx}">Delete</button>
        </div>
      </div>

      <div class="ad-grid-3">
        ${fieldText('Title', `writings.${selectedWritingIdx}.title`)}
        ${fieldText('Slug', `writings.${selectedWritingIdx}.slug`)}
        <div class="ad-field"><label>Card Layout</label>
          <select data-path="writings.${selectedWritingIdx}.layout">
            ${['hero', 'card', 'wide'].map(l => `<option value="${l}"${w.layout === l ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        ${fieldText('Card Top Label', `writings.${selectedWritingIdx}.label`)}
        ${fieldText('Article Eyebrow', `writings.${selectedWritingIdx}.eyebrow`)}
        ${fieldText('Archive Category', `writings.${selectedWritingIdx}.archiveCategory`)}
        ${fieldText('Date Display', `writings.${selectedWritingIdx}.dateDisplay`)}
        ${fieldText('Short Date (Archive)', `writings.${selectedWritingIdx}.shortDate`)}
        ${fieldText('ISO Date (YYYY-MM-DD)', `writings.${selectedWritingIdx}.dateIso`)}
        ${fieldText('Read Time', `writings.${selectedWritingIdx}.readTime`)}
        ${fieldText('Year', `writings.${selectedWritingIdx}.year`)}
        ${fieldText('URL Route', `writings.${selectedWritingIdx}.url`)}
      </div>

      <div class="ad-grid-2">
        <div class="ad-field">
          <label>Cover Image Thumbnail + Path</label>
          <div style="display:flex;gap:8px;align-items:center;">
            <img class="ad-media-thumb" src="${resolveAsset(w.image)}" alt="" onerror="this.style.opacity='0.2'">
            <input type="text" data-path="writings.${selectedWritingIdx}.image" value="${escapeHtml(w.image || '')}">
          </div>
        </div>
        ${fieldText('Image Alt Text', `writings.${selectedWritingIdx}.imageAlt`)}
      </div>

      <div class="ad-grid-2">
        <div class="ad-field">
          <label>Filter Chip Topics</label>
          <div class="ad-row-actions">
            ${topicCheck('strategy', 'Strategy')}
            ${topicCheck('product', 'Product')}
            ${topicCheck('brand', 'Brand Scan')}
            ${topicCheck('consumer', 'Consumer Insight')}
          </div>
        </div>
        ${fieldCsvLines('Article Sidebar Tags (comma-separated)', `writings.${selectedWritingIdx}.tags`)}
      </div>

      ${fieldText('Article Summary / Excerpt', `writings.${selectedWritingIdx}.summary`, { multiline: true })}
      ${w.layout === 'hero' ? fieldText('Featured Hero Subtext', `writings.${selectedWritingIdx}.heroSub`, { multiline: true }) : ''}
      ${fieldText('Full Article Body (HTML paragraphs, <h2>, <ul>, <blockquote>, <table>)', `writings.${selectedWritingIdx}.bodyHtml`, { multiline: true, code: true })}
    </section>` : '<section class="ad-card"><p class="ad-muted">No writings yet. Click "+ Add Writing".</p></section>';

  return `
    <div class="ad-header">
      <div><h1>Writings &amp; Case Studies (${list.length})</h1><p>Create, edit, duplicate, reorder, or remove case studies and articles.</p></div>
      <button type="button" class="ad-btn ad-btn--primary" data-arr-act="add-wr">+ Add Writing</button>
    </div>

    <div class="ad-split">
      <div class="ad-card"><div class="ad-list">${masterList}</div></div>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${editor}
        <section class="ad-card">
          <h2>Writing Index Header &amp; Quote Card</h2>
          <div class="ad-grid-2">
            ${fieldText('Eyebrow', 'writingPage.eyebrow')}
            ${fieldText('Main Title', 'writingPage.title')}
            ${fieldText('Archive Section Heading', 'writingPage.archiveHeading')}
            ${fieldText('Quote Card Label', 'writingPage.quoteTile.label')}
          </div>
          ${fieldText('Header Lede HTML', 'writingPage.ledeHtml', { multiline: true })}
          <div class="ad-grid-2">
            ${fieldText('Quote Card Text', 'writingPage.quoteTile.text', { multiline: true })}
            ${fieldText('Quote CTA Link Href', 'writingPage.quoteTile.href')}
          </div>
        </section>
      </div>
    </div>
  `;
}

/* ---------- Tab 7: All Bento Widgets ---------- */
function renderWidgetsTab() {
  const subtabs = [
    ['order', 'Order & Visibility'],
    ['avatar', 'Memoji Avatar'],
    ['office', 'Office Hours'],
    ['switcher', 'App Switcher'],
    ['mindset', 'Mindset & Notes'],
    ['freeform', 'Career Freeform'],
    ['photos', 'Travel Photos'],
    ['music', 'YouTube Music'],
    ['books', 'Books & Booth'],
    ['contact', 'Contact & Maps'],
    ['featured', 'Story & Shortcut']
  ];

  const tabsHtml = subtabs.map(([id, label]) =>
    `<button type="button" class="ad-subtab${activeWidgetTab === id ? ' is-active' : ''}" data-wtab="${id}">${label}</button>`
  ).join('');

  let body = '';

  if (activeWidgetTab === 'order') {
    const order = state.widgetsOrder || [];
    const vis = state.widgetsVisibility || {};
    body = `
      <section class="ad-card">
        <h2>Bento Grid Order &amp; Visibility</h2>
        <p class="ad-muted">Control default tile sequence and toggle whether any widget shows on the homepage grid.</p>
        <div class="ad-list">
          ${order.map((cls, i) => `
            <div class="ad-list-item">
              <div class="ad-card-head">
                <strong>#${i + 1} · ${escapeHtml(cls.replace('tile--', ''))}</strong>
                <div class="ad-row-actions">
                  <label class="ad-check"><input type="checkbox" data-vis-tile="${escapeHtml(cls)}"${vis[cls] !== false ? ' checked' : ''}> Visible</label>
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="widgetsOrder" data-idx="${i}">↑</button>
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="widgetsOrder" data-idx="${i}">↓</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'avatar') {
    body = `
      <section class="ad-card">
        <h2>Avatar &amp; Memoji Siri Widget</h2>
        <div class="ad-grid-3">
          ${fieldText('Pixel Art Image', 'widgets.avatar.pixelImg')}
          ${fieldText('Photo Image', 'widgets.avatar.photoImg')}
          ${fieldText('Memoji Image', 'widgets.avatar.memojiImg')}
          ${fieldText('Siri Bar Placeholder', 'widgets.avatar.siriPlaceholder')}
          ${fieldText('Prompt: Turn into Memoji', 'widgets.avatar.looks.memoji.prompt')}
          ${fieldText('Label: Memoji Button', 'widgets.avatar.looks.pixel.label')}
          ${fieldText('Prompt: Change back', 'widgets.avatar.looks.pixel.prompt')}
          ${fieldText('Label: Change back', 'widgets.avatar.looks.memoji.label')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'office') {
    const events = state.widgets.office?.events || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Office Hours / Calendar Widget</h2>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-office-ev">+ Add Booked Item</button>
        </div>
        <div class="ad-grid-3">
          ${fieldText('Calendly URL', 'widgets.office.calendlyUrl')}
          ${fieldText('Email', 'widgets.office.email')}
          ${fieldText('Footer Copy', 'widgets.office.footer')}
          ${fieldText('Open Slot Title', 'widgets.office.openSlot.title')}
          ${fieldText('Open Slot Status', 'widgets.office.openSlot.status')}
          ${fieldText('Open Slot CTA', 'widgets.office.openSlot.cta')}
        </div>
        <div class="ad-list">
          ${events.map((ev, i) => `
            <div class="ad-list-item">
              <div class="ad-grid-3">
                ${fieldText('Event Title', `widgets.office.events.${i}.title`)}
                ${fieldText('Time / Range', `widgets.office.events.${i}.time`)}
                <div class="ad-row-actions" style="align-self:end;">
                  <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.office.events" data-idx="${i}">Delete</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'switcher') {
    const apps = state.widgets.switcher?.apps || [];
    if (activeSwitcherIdx >= apps.length) activeSwitcherIdx = Math.max(0, apps.length - 1);
    const app = apps[activeSwitcherIdx];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>App Switcher Dock</h2>
          <div class="ad-subtabs">
            ${apps.map((a, i) => `<button type="button" class="ad-subtab${i === activeSwitcherIdx ? ' is-active' : ''}" data-sw-idx="${i}">${escapeHtml(a.label)}</button>`).join('')}
          </div>
        </div>
        ${app ? `
          <div class="ad-grid-3">
            ${fieldText('Dock App Label', `widgets.switcher.apps.${activeSwitcherIdx}.label`)}
            ${fieldText('Dock Icon Path', `widgets.switcher.apps.${activeSwitcherIdx}.icon`)}
            <div class="ad-row-actions" style="align-self:end;">
              <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-sw-card" data-idx="${activeSwitcherIdx}">+ Add Card</button>
            </div>
          </div>
          <div class="ad-list">
            ${(app.cards || []).map((c, ci) => `
              <div class="ad-list-item">
                <div class="ad-grid-3">
                  ${fieldText('Card Title', `widgets.switcher.apps.${activeSwitcherIdx}.cards.${ci}.title`)}
                  ${fieldText('Subtitle / URL Label', `widgets.switcher.apps.${activeSwitcherIdx}.cards.${ci}.subtitle`)}
                  ${fieldText('Href (leave empty for note card)', `widgets.switcher.apps.${activeSwitcherIdx}.cards.${ci}.href`)}
                  ${fieldText('Icon Path (optional)', `widgets.switcher.apps.${activeSwitcherIdx}.cards.${ci}.icon`)}
                  ${fieldText('Emoji (optional)', `widgets.switcher.apps.${activeSwitcherIdx}.cards.${ci}.emoji`)}
                  <div class="ad-row-actions" style="align-self:end;">
                    <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.switcher.apps.${activeSwitcherIdx}.cards" data-idx="${ci}">Delete</button>
                  </div>
                </div>
              </div>`).join('')}
          </div>` : ''}
      </section>`;
  } else if (activeWidgetTab === 'mindset') {
    const notes = state.widgets.mindset?.notes || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Mindset &amp; Notes Mail Widget</h2>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-ms-note">+ Add Note</button>
        </div>
        <div class="ad-grid-3">
          ${fieldText('Widget Heading', 'widgets.mindset.title')}
          ${fieldText('Widget Subtitle', 'widgets.mindset.subtitle')}
          ${fieldText('Top Right Link Label', 'widgets.mindset.ctaLabel')}
        </div>
        <div class="ad-list">
          ${notes.map((n, i) => `
            <div class="ad-list-item">
              <div class="ad-card-head">
                <strong>${escapeHtml(n.from || n.id)}</strong>
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.mindset.notes" data-idx="${i}">Delete</button>
              </div>
              <div class="ad-grid-3">
                ${fieldText('From / Tab Name', `widgets.mindset.notes.${i}.from`)}
                ${fieldText('Badge', `widgets.mindset.notes.${i}.badge`)}
                ${fieldText('Modal Tag', `widgets.mindset.notes.${i}.tag`)}
                ${fieldText('Row Subject', `widgets.mindset.notes.${i}.subject`)}
                ${fieldText('Modal Title', `widgets.mindset.notes.${i}.title`)}
                ${fieldText('Row Preview Line', `widgets.mindset.notes.${i}.preview`)}
              </div>
              <div class="ad-grid-2">
                ${fieldLinesObjectsHtml('Modal Paragraphs', `widgets.mindset.notes.${i}.paragraphs`)}
                ${fieldCsvLines('Modal Bullet Points (1 per line)', `widgets.mindset.notes.${i}.bullets`, { multiline: true })}
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'freeform') {
    const notes = state.widgets.freeform?.notes || [];
    const roles = state.widgets.freeform?.roles || [];
    const bars = state.widgets.freeform?.bars || [];
    body = `
      <section class="ad-card">
        <h2>Career Freeform Board</h2>
        <div class="ad-grid-2">
          ${fieldText('Reset Dialog Title', 'widgets.freeform.resetTitle')}
          ${fieldText('Reset Dialog Message', 'widgets.freeform.resetBody')}
        </div>
        <h3>Sticky Notes (${notes.length})</h3>
        <div class="ad-list">
          ${notes.map((_, i) => `
            <div class="ad-list-item"><div class="ad-grid-3">
              ${fieldText('Sticky Note Copy', `widgets.freeform.notes.${i}.text`)}
              ${fieldText('Color Token', `widgets.freeform.notes.${i}.color`)}
              <div style="display:flex;gap:8px;">
                ${fieldText('X', `widgets.freeform.notes.${i}.x`, { type: 'number' })}
                ${fieldText('Y', `widgets.freeform.notes.${i}.y`, { type: 'number' })}
              </div>
            </div></div>`).join('')}
        </div>
        <h3>Role Cards (${roles.length})</h3>
        <div class="ad-list">
          ${roles.map((_, i) => `
            <div class="ad-list-item"><div class="ad-grid-3">
              ${fieldText('Company', `widgets.freeform.roles.${i}.company`)}
              ${fieldText('Title', `widgets.freeform.roles.${i}.title`)}
              ${fieldText('Period', `widgets.freeform.roles.${i}.when`)}
              ${fieldText('Subtitle / Location', `widgets.freeform.roles.${i}.where`)}
              ${fieldText('X', `widgets.freeform.roles.${i}.x`, { type: 'number' })}
              ${fieldText('Y', `widgets.freeform.roles.${i}.y`, { type: 'number' })}
            </div></div>`).join('')}
        </div>
        <h3>Bottom Milestone Bars (${bars.length})</h3>
        <div class="ad-list">
          ${bars.map((_, i) => `
            <div class="ad-list-item"><div class="ad-grid-3">
              ${fieldText('Bar Label', `widgets.freeform.bars.${i}.label`)}
              ${fieldText('Width', `widgets.freeform.bars.${i}.w`, { type: 'number' })}
              ${fieldText('X Position', `widgets.freeform.bars.${i}.x`, { type: 'number' })}
            </div></div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'photos') {
    const slides = state.widgets.photos?.slides || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Travel Photos Carousel (${slides.length})</h2>
          <button type="button" class="ad-btn ad-btn--primary ad-btn--sm" data-arr-act="add-photo">+ Add Photo</button>
        </div>
        <div class="ad-list">
          ${slides.map((s, i) => `
            <div class="ad-list-item">
              <div class="ad-card-head">
                <div style="display:flex;gap:10px;align-items:center;">
                  <img class="ad-media-thumb" src="${resolveAsset(s.src)}" alt="" onerror="this.style.opacity='0.2'">
                  <strong>${escapeHtml(s.caption || `Slide #${i + 1}`)}</strong>
                </div>
                <div class="ad-row-actions">
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="widgets.photos.slides" data-idx="${i}">↑</button>
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="widgets.photos.slides" data-idx="${i}">↓</button>
                  <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.photos.slides" data-idx="${i}">Delete</button>
                </div>
              </div>
              <div class="ad-grid-3">
                ${fieldText('Image Path', `widgets.photos.slides.${i}.src`)}
                ${fieldText('Caption', `widgets.photos.slides.${i}.caption`)}
                ${fieldText('Alt Description', `widgets.photos.slides.${i}.alt`)}
                ${fieldText('Camera Device', `widgets.photos.slides.${i}.device`)}
                ${fieldText('Lens Spec', `widgets.photos.slides.${i}.lens`)}
                ${fieldText('Date (YYYY-MM-DD)', `widgets.photos.slides.${i}.date`)}
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'music') {
    const tracks = state.widgets.music?.tracks || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>YouTube Music Player (${tracks.length} Tracks)</h2>
          <button type="button" class="ad-btn ad-btn--primary ad-btn--sm" data-arr-act="add-track">+ Add Track</button>
        </div>
        <div class="ad-grid-3">
          ${fieldText('Playlist Name', 'widgets.music.playlistName')}
          ${fieldText('Playlist URL', 'widgets.music.playlistUrl')}
          ${fieldText('Hero Cover Image', 'widgets.music.coverImg')}
        </div>
        <div class="ad-list">
          ${tracks.map((tr, i) => `
            <div class="ad-list-item">
              <div class="ad-card-head">
                <div style="display:flex;gap:10px;align-items:center;">
                  <img class="ad-media-thumb" src="${resolveAsset(tr.img)}" alt="" onerror="this.style.opacity='0.2'">
                  <strong>${escapeHtml(tr.title)} — ${escapeHtml(tr.artist)}</strong>
                </div>
                <div class="ad-row-actions">
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="up" data-arr="widgets.music.tracks" data-idx="${i}">↑</button>
                  <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="down" data-arr="widgets.music.tracks" data-idx="${i}">↓</button>
                  <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.music.tracks" data-idx="${i}">Delete</button>
                </div>
              </div>
              <div class="ad-grid-3">
                ${fieldText('Track Title', `widgets.music.tracks.${i}.title`)}
                ${fieldText('Artist', `widgets.music.tracks.${i}.artist`)}
                ${fieldText('Duration', `widgets.music.tracks.${i}.duration`)}
                ${fieldText('Artwork Path', `widgets.music.tracks.${i}.img`)}
                ${fieldText('Glow Hex Color', `widgets.music.tracks.${i}.color`)}
                ${fieldText('YouTube Music URL', `widgets.music.tracks.${i}.url`)}
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'books') {
    const books = state.widgets.books?.items || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Bookshelf &amp; Photo Booth</h2>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-book">+ Add Book</button>
        </div>
        <div class="ad-grid-2">
          ${fieldText('Books Heading', 'widgets.books.title')}
          ${fieldText('Books Subtitle', 'widgets.books.subtitle')}
        </div>
        <div class="ad-list">
          ${books.map((b, i) => `
            <div class="ad-list-item">
              <div class="ad-grid-3" style="align-items:end;">
                ${fieldText('Book Title', `widgets.books.items.${i}.title`)}
                ${fieldText('Cover Image Path', `widgets.books.items.${i}.src`)}
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.books.items" data-idx="${i}">Delete</button>
              </div>
            </div>`).join('')}
        </div>
        <h3>Photo Booth Settings</h3>
        <div class="ad-grid-3">
          ${fieldText('Tile Caption', 'widgets.photobooth.caption')}
          ${fieldText('App Icon Path', 'widgets.photobooth.icon')}
          ${fieldText('Modal Title', 'widgets.photobooth.modalTitle')}
        </div>
      </section>`;
  } else if (activeWidgetTab === 'contact') {
    const actions = state.widgets.contact?.actions || [];
    const wps = state.widgets.findmy?.waypoints || [];
    body = `
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Contact Card</h2>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-ct-act">+ Add Button</button>
        </div>
        <div class="ad-grid-2">
          ${fieldText('Display Name', 'widgets.contact.name')}
          ${fieldText('Tagline Note', 'widgets.contact.note')}
          ${fieldText('Avatar Image', 'widgets.contact.avatarImg')}
          ${fieldText('Copy-Email Address', 'widgets.contact.email')}
        </div>
        <div class="ad-list">
          ${actions.map((_, i) => `
            <div class="ad-list-item"><div class="ad-grid-3">
              ${fieldText('Button Label', `widgets.contact.actions.${i}.label`)}
              ${fieldText('Icon (mail/linkedin/x/resume)', `widgets.contact.actions.${i}.icon`)}
              <div style="display:flex;gap:8px;align-items:flex-end;">
                ${fieldText('Link Href', `widgets.contact.actions.${i}.href`)}
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.contact.actions" data-idx="${i}">×</button>
              </div>
            </div></div>`).join('')}
        </div>
      </section>
      <section class="ad-card">
        <div class="ad-card-head">
          <h2>Find My Map &amp; Route Waypoints (${wps.length})</h2>
          <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-arr-act="add-wp">+ Add Waypoint</button>
        </div>
        <div class="ad-grid-3">
          ${fieldText('Map Image Path', 'widgets.findmy.mapImg')}
          ${fieldText('Pin Avatar Path', 'widgets.findmy.pinImg')}
          ${fieldText('Card Name', 'widgets.findmy.name')}
        </div>
        <div class="ad-list">
          ${wps.map((_, i) => `
            <div class="ad-list-item"><div class="ad-grid-3">
              ${fieldText('Waypoint Label', `widgets.findmy.waypoints.${i}.label`)}
              ${fieldText('X (0..1)', `widgets.findmy.waypoints.${i}.x`, { type: 'number' })}
              <div style="display:flex;gap:8px;align-items:flex-end;">
                ${fieldText('Y (0..1)', `widgets.findmy.waypoints.${i}.y`, { type: 'number' })}
                <button type="button" class="ad-btn ad-btn--danger ad-btn--sm" data-arr-act="del" data-arr="widgets.findmy.waypoints" data-idx="${i}">×</button>
              </div>
            </div></div>`).join('')}
        </div>
      </section>`;
  } else {
    body = `
      <section class="ad-card">
        <h2>Featured Story Tile &amp; Keyboard Shortcut</h2>
        <div class="ad-grid-2">
          ${fieldText('News Source', 'widgets.news.source')}
          ${fieldText('News Headline', 'widgets.news.title')}
          ${fieldText('Destination Href', 'widgets.news.href')}
          ${fieldText('CTA App Label', 'widgets.news.appLabel')}
          ${fieldText('Light Cover Path', 'widgets.news.lightImg')}
          ${fieldText('Dark Cover Path', 'widgets.news.darkImg')}
          ${fieldText('Shortcut Hint', 'widgets.shortcut.hint')}
          ${fieldText('Mobile Tap Hint', 'widgets.shortcut.tapLabel')}
        </div>
      </section>`;
  }

  return `
    <div class="ad-header">
      <div><h1>Bento Widgets</h1><p>Edit every homepage widget, layout order, visibility, links, metrics, and media.</p></div>
    </div>
    <div class="ad-subtabs">${tabsHtml}</div>
    ${body}
  `;
}

/* ---------- Tab 8: Global Media Library + Find & Replace ---------- */
function replaceMediaStringDeep(node, findStr, replaceStr) {
  if (typeof node === 'string') return node === findStr ? replaceStr : node;
  if (Array.isArray(node)) return node.map(item => replaceMediaStringDeep(item, findStr, replaceStr));
  if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) {
      node[k] = replaceMediaStringDeep(node[k], findStr, replaceStr);
    }
  }
  return node;
}

function renderMediaTab() {
  const refs = collectMediaRefs(state);
  return `
    <div class="ad-header">
      <div><h1>Media Library Registry (${refs.length})</h1><p>Every image/icon path referenced across data.js, with global find &amp; replace.</p></div>
    </div>

    <section class="ad-card">
      <h2>Global Media Path Replace</h2>
      <div class="ad-grid-3" style="align-items:end;">
        <div class="ad-field"><label>Current Asset Path</label><input type="text" id="media-find" placeholder="assets/avatar/photo.jpg?v=3"></div>
        <div class="ad-field"><label>New Asset Path / URL</label><input type="text" id="media-replace" placeholder="assets/avatar/new-photo.jpg"></div>
        <button type="button" class="ad-btn ad-btn--primary" id="media-replace-btn">Replace Across Entire data.js</button>
      </div>
    </section>

    <section class="ad-card">
      <div class="ad-list">
        ${refs.map(r => `
          <div class="ad-list-item">
            <div style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
              <div style="display:flex;gap:12px;align-items:center;">
                <img class="ad-media-thumb" src="${resolveAsset(r.path)}" alt="" onerror="this.style.opacity='0.25'">
                <div>
                  <strong>${escapeHtml(r.label)}</strong>
                  <div class="ad-muted">${escapeHtml(r.section)} · <code>${escapeHtml(r.path)}</code></div>
                </div>
              </div>
              <button type="button" class="ad-btn ad-btn--soft ad-btn--sm" data-fill-media="${escapeHtml(r.path)}">Edit Path</button>
            </div>
          </div>`).join('')}
      </div>
    </section>
  `;
}

/* ---------- Master Render & Event Wiring ---------- */
function renderNav() {
  navBox?.querySelectorAll('.ad-nav-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
  });
}

function render() {
  if (!authSession.authenticated || !workspace) return;
  renderNav();
  updateTopStatus();

  if (activeTab === 'github') workspace.innerHTML = renderGitHubTab();
  else if (activeTab === 'site') workspace.innerHTML = renderSiteTab();
  else if (activeTab === 'horizon') workspace.innerHTML = renderHorizonTab();
  else if (activeTab === 'about') workspace.innerHTML = renderAboutTab();
  else if (activeTab === 'projects') workspace.innerHTML = renderProjectsTab();
  else if (activeTab === 'writings') workspace.innerHTML = renderWritingsTab();
  else if (activeTab === 'widgets') workspace.innerHTML = renderWidgetsTab();
  else if (activeTab === 'media') workspace.innerHTML = renderMediaTab();

  bindWorkspaceEvents();
}

function bindWorkspaceEvents() {
  // Input bindings (mutate state + auto-save preview without losing focus)
  workspace.querySelectorAll('[data-path]').forEach(el => {
    const handler = () => {
      const val = el.type === 'number' ? Number(el.value || 0) : el.value;
      setAt(state, el.dataset.path, val);
      persistDraft();
      if (el.dataset.rerender === '1') render();
    };
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
  });

  workspace.querySelectorAll('[data-array-path]').forEach(el => {
    el.addEventListener('input', () => {
      const arr = el.dataset.sep === 'line'
        ? el.value.split('\n').map(s => s.trimEnd()).filter(Boolean)
        : el.value.split(',').map(s => s.trim()).filter(Boolean);
      setAt(state, el.dataset.arrayPath, arr);
      persistDraft();
    });
  });

  workspace.querySelectorAll('[data-paras-path]').forEach(el => {
    el.addEventListener('input', () => {
      const arr = el.value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
      setAt(state, el.dataset.parasPath, arr);
      persistDraft();
    });
  });

  workspace.querySelectorAll('[data-bool-path]').forEach(el => {
    el.addEventListener('change', () => {
      setAt(state, el.dataset.boolPath, Boolean(el.checked));
      persistDraft();
    });
  });

  workspace.querySelectorAll('[data-vis-tile]').forEach(el => {
    el.addEventListener('change', () => {
      if (!state.widgetsVisibility) state.widgetsVisibility = {};
      state.widgetsVisibility[el.dataset.visTile] = Boolean(el.checked);
      persistDraft();
    });
  });

  workspace.querySelectorAll('[data-wr-topic]').forEach(el => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.idx);
      const item = state.writings[idx];
      if (!item) return;
      const set = new Set(Array.isArray(item.topics) ? item.topics : []);
      if (el.checked) set.add(el.dataset.wrTopic);
      else set.delete(el.dataset.wrTopic);
      item.topics = [...set];
      persistDraft();
    });
  });

  workspace.querySelectorAll('[data-select-proj]').forEach(btn => {
    btn.addEventListener('click', () => { selectedProjectIdx = Number(btn.dataset.selectProj); render(); });
  });
  workspace.querySelectorAll('[data-select-wr]').forEach(btn => {
    btn.addEventListener('click', () => { selectedWritingIdx = Number(btn.dataset.selectWr); render(); });
  });
  workspace.querySelectorAll('[data-wtab]').forEach(btn => {
    btn.addEventListener('click', () => { activeWidgetTab = btn.dataset.wtab; render(); });
  });
  workspace.querySelectorAll('[data-sw-idx]').forEach(btn => {
    btn.addEventListener('click', () => { activeSwitcherIdx = Number(btn.dataset.swIdx); render(); });
  });

  workspace.querySelectorAll('[data-arr-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.arrAct;
      const arrPath = btn.dataset.arr;
      const idx = Number(btn.dataset.idx);

      if (act === 'up' || act === 'down' || act === 'del' || act === 'dup') {
        const list = getAt(state, arrPath);
        if (!Array.isArray(list)) return;
        if (act === 'up') arrayMove(list, idx, -1);
        else if (act === 'down') arrayMove(list, idx, 1);
        else if (act === 'del') {
          list.splice(idx, 1);
          if (arrPath === 'projects' && selectedProjectIdx >= list.length) selectedProjectIdx = Math.max(0, list.length - 1);
          if (arrPath === 'writings' && selectedWritingIdx >= list.length) selectedWritingIdx = Math.max(0, list.length - 1);
        } else if (act === 'dup') {
          list.splice(idx + 1, 0, deepClone(list[idx]));
        }
      } else if (act === 'add-hz') {
        state.horizon.cards.unshift({ kind: 'notif', icon: 'product', tone: 'product', app: 'New Signal', text: 'Your card text here' });
      } else if (act === 'add-tl') {
        state.about.timeline.items.unshift({
          id: `tm-${Date.now().toString(36)}`,
          datetime: '2026-09',
          dateRange: 'Sep 2026 – Present',
          role: 'New Role',
          company: 'Organization',
          companyUrl: '',
          location: 'Location',
          detailsHtml: ['Role highlight here.']
        });
      } else if (act === 'add-proj') {
        const slug = `project-${Date.now().toString(36)}`;
        state.projects.push({
          slug,
          hasStaticPage: false,
          url: `/projects/?project=${slug}`,
          cardType: 'band',
          cardThemeClass: 'pj-story--band pj-story--sc',
          eyebrow: 'New Project · 2026',
          title: 'Headline describing what this project ships',
          name: 'New Project',
          stripSubtitle: 'Short subtitle',
          ctaLabel: 'View',
          previewDomain: '',
          image: 'assets/projects/sc-card.svg',
          icon: { text: 'NP', img: '', bg: '#172724', ink: '#79e2d2', size: '', vtIcon: '', vtName: '' },
          subtitle: 'Project subtitle',
          meta: '2026 · Stack / Role',
          tags: ['Product'],
          actions: [{ label: 'Back to Projects', href: '/projects/', external: false, primary: false }],
          facts: [{ label: 'Year', value: '2026', note: 'Shipped' }],
          sectionHeading: 'Case Study Breakdown',
          leftHtml: '<h3>Problem</h3><p>Describe the user problem and solution here.</p>',
          rightHtml: '<h3>Impact</h3><p>Share outcomes and metrics here.</p>',
          callout: { title: 'Key Insight', badge: 'Product', bodyHtml: 'Core takeaway from building this.' }
        });
        selectedProjectIdx = state.projects.length - 1;
      } else if (act === 'dup-proj') {
        const clone = deepClone(state.projects[idx]);
        clone.slug = `${slugify(clone.slug || clone.name)}-${Date.now().toString(36).slice(-4)}`;
        clone.hasStaticPage = false;
        clone.url = `/projects/?project=${clone.slug}`;
        clone.name = `${clone.name || clone.title} (Copy)`;
        state.projects.splice(idx + 1, 0, clone);
        selectedProjectIdx = idx + 1;
      } else if (act === 'add-proj-act') {
        state.projects[idx].actions.push({ label: 'Open Link ↗', href: 'https://', external: true, primary: false });
      } else if (act === 'add-proj-fact') {
        state.projects[idx].facts.push({ label: 'Metric', value: '100%', note: 'Detail' });
      } else if (act === 'add-wr') {
        const slug = `case-study-${Date.now().toString(36)}`;
        state.writings.push({
          slug,
          hasStaticPage: false,
          url: `/writing/?article=${slug}`,
          layout: 'card',
          label: 'Product & Strategy · 2026',
          eyebrow: 'Case Study · Notes',
          title: 'New Case Study',
          summary: 'Concise summary of the research or product teardown.',
          heroSub: '',
          archiveCategory: 'Product & Strategy',
          shortDate: 'New',
          dateIso: new Date().toISOString().slice(0, 10),
          dateDisplay: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
          readTime: '5 min read',
          year: String(new Date().getFullYear()),
          topics: ['strategy', 'product'],
          tags: ['Strategy', 'Product'],
          image: 'assets/writing/case-apple.jpg',
          imageAlt: 'Case study cover image',
          author: state.site?.name || 'Ankur Dhatwalia',
          authorImg: state.site?.avatarPhoto || 'assets/avatar/photo.jpg?v=3',
          shareXText: '',
          extraLinks: [],
          bodyHtml: '<p>Write your case study sections using paragraphs, <code>&lt;h2&gt;</code>, and <code>&lt;blockquote&gt;</code> tags.</p>'
        });
        selectedWritingIdx = state.writings.length - 1;
      } else if (act === 'dup-wr') {
        const clone = deepClone(state.writings[idx]);
        clone.slug = `${slugify(clone.slug || clone.title)}-${Date.now().toString(36).slice(-4)}`;
        clone.hasStaticPage = false;
        clone.url = `/writing/?article=${clone.slug}`;
        clone.title = `${clone.title} (Copy)`;
        if (clone.layout === 'hero') clone.layout = 'card';
        state.writings.splice(idx + 1, 0, clone);
        selectedWritingIdx = idx + 1;
      } else if (act === 'add-office-ev') {
        state.widgets.office.events.push({ title: 'New Focus', time: '2026' });
      } else if (act === 'add-sw-card') {
        state.widgets.switcher.apps[idx].cards.push({ title: 'New Bookmark', subtitle: 'example.com', href: 'https://example.com', external: true, emoji: '🔗' });
      } else if (act === 'add-ms-note') {
        const id = `note-${Date.now().toString(36)}`;
        state.widgets.mindset.notes.push({
          id, from: 'Topic', badge: 'Note', subject: 'Note Subject', preview: 'One-line preview text…',
          isNew: false, isRead: true, kicker: 'Note', tag: 'Note', title: 'Full Modal Heading',
          paragraphs: ['Write body paragraphs here.'], bullets: ['Key point']
        });
      } else if (act === 'add-photo') {
        state.widgets.photos.slides.push({
          src: 'assets/photos/india-chandigarh-sukhna.jpg', alt: 'Photo description',
          caption: '📍 Location', device: 'Apple iPhone 15', lens: 'Main Camera — 26 mm f1.6', mp: '12', date: '2026-01-01'
        });
      } else if (act === 'add-track') {
        state.widgets.music.tracks.push({
          title: 'New Track', artist: 'Artist', duration: '3:30', color: '#2e6f4e',
          img: 'assets/playlists/track-1.jpg', url: 'https://music.youtube.com/'
        });
      } else if (act === 'add-book') {
        state.widgets.books.items.push({ title: 'New Book', src: 'assets/books/book-1.jpg' });
      } else if (act === 'add-ct-act') {
        state.widgets.contact.actions.push({ label: 'link', icon: 'resume', href: 'https://', external: true });
      } else if (act === 'add-wp') {
        state.widgets.findmy.waypoints.push({ x: 0.5, y: 0.5, label: 'New Stop' });
      }

      persistDraft();
      render();
    });
  });

  // GitHub panel listeners
  if (activeTab === 'github') {
    const bindCfg = (id, key) => {
      document.getElementById(id)?.addEventListener('input', e => {
        ghCfg[key] = e.target.value;
        saveGhConfig();
      });
    };
    bindCfg('gh-owner', 'owner');
    bindCfg('gh-repo', 'repo');
    bindCfg('gh-branch', 'branch');
    bindCfg('gh-path', 'path');
    bindCfg('gh-msg', 'commitMessage');

    document.getElementById('gh-pat')?.addEventListener('input', e => setPat(e.target.value.trim()));
    document.getElementById('gh-remember')?.addEventListener('change', e => {
      const currentPat = getPat();
      ghCfg.rememberMode = e.target.value;
      saveGhConfig();
      setPat(currentPat);
    });
    document.getElementById('gh-pat-toggle')?.addEventListener('click', e => {
      const inp = document.getElementById('gh-pat');
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      e.target.textContent = show ? 'Hide' : 'Show';
    });
    document.getElementById('gh-pat-clear')?.addEventListener('click', () => {
      setPat('');
      const inp = document.getElementById('gh-pat');
      if (inp) inp.value = '';
      showToast('Cleared PAT from browser storage');
    });
    document.getElementById('gh-test-btn')?.addEventListener('click', async () => {
      ghStatus = { kind: '', text: 'Testing GitHub connection…', commitUrl: '' };
      render();
      try {
        const res = await fetchGitHubFile({ loadContent: false });
        ghStatus = res.exists
          ? { kind: 'ok', text: `Connected to ${ghCfg.owner}/${ghCfg.repo}@${ghCfg.branch}\nFound ${ghCfg.path} (SHA: ${res.sha})`, commitUrl: '' }
          : { kind: 'ok', text: `Connected to ${ghCfg.owner}/${ghCfg.repo}@${ghCfg.branch}\n"${ghCfg.path}" does not exist yet — first push will create it.`, commitUrl: '' };
      } catch (err) {
        ghStatus = { kind: 'err', text: `Connection error: ${err.message}`, commitUrl: '' };
      }
      render();
    });
    document.getElementById('gh-pull-btn')?.addEventListener('click', pullDataFromGitHub);
    document.getElementById('gh-push-inline-btn')?.addEventListener('click', pushDataToGitHub);

    document.getElementById('ad-copy-code')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(serializeDataJs(state));
        showToast('Copied data.js code to clipboard');
      } catch {
        showToast('Copy failed — use Download data.js instead');
      }
    });
    document.getElementById('ad-import-file')?.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        const parsed = file.name.endsWith('.json') ? JSON.parse(txt) : await extractPortfolioObject(txt);
        state = deepMerge(PORTFOLIO_DATA, parsed);
        persistDraft();
        render();
        showToast(`Imported ${file.name} into preview draft`);
      } catch (err) {
        showToast(`Import error: ${err.message}`);
      }
    });
  }

  // Media replace listeners
  if (activeTab === 'media') {
    workspace.querySelectorAll('[data-fill-media]').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = document.getElementById('media-find');
        const r = document.getElementById('media-replace');
        if (f) f.value = btn.dataset.fillMedia;
        if (r) { r.value = btn.dataset.fillMedia; r.focus(); }
      });
    });
    document.getElementById('media-replace-btn')?.addEventListener('click', () => {
      const findStr = document.getElementById('media-find')?.value.trim();
      const replStr = document.getElementById('media-replace')?.value.trim();
      if (!findStr || !replStr) { showToast('Enter both source and replacement paths'); return; }
      state = replaceMediaStringDeep(state, findStr, replStr);
      persistDraft();
      render();
      showToast('Updated matching media paths across data.js');
    });
  }
}

/* ---------- Top Bar & Nav Wiring ---------- */
navBox?.querySelectorAll('.ad-nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    render();
  });
});

resetBtn?.addEventListener('click', () => {
  resetPreviewDraft();
  state = getPortfolioData();
  render();
  showToast('Reset to saved data.js');
});

downloadBtn?.addEventListener('click', downloadDataJs);
pushBtn?.addEventListener('click', pushDataToGitHub);

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
}

themeBtn?.addEventListener('click', toggleTheme);
gateThemeBtn?.addEventListener('click', toggleTheme);

gatePatToggle?.addEventListener('click', () => {
  if (!gatePat) return;
  const show = gatePat.type === 'password';
  gatePat.type = show ? 'text' : 'password';
  gatePatToggle.textContent = show ? 'Hide' : 'Show';
});

gateForm?.addEventListener('submit', async e => {
  e.preventDefault();
  if (gateSubmitBtn) {
    gateSubmitBtn.disabled = true;
    gateSubmitBtn.textContent = 'Verifying with GitHub…';
  }
  setGateStatus('', 'Checking GitHub user login and repository write permissions…');
  try {
    await verifyAndUnlock({
      expectedLogin: gateUser?.value,
      owner: gateOwner?.value,
      repo: gateRepo?.value,
      branch: gateBranch?.value,
      path: gatePath?.value,
      pat: gatePat?.value,
      rememberMode: gateRemember?.value
    });
    setGateStatus('', '');
    showToast(`Signed in as @${authSession.userLogin}`);
  } catch (err) {
    setGateStatus('err', err.message);
  } finally {
    if (gateSubmitBtn) {
      gateSubmitBtn.disabled = false;
      gateSubmitBtn.textContent = 'Verify GitHub Login & Unlock Editor';
    }
  }
});

logoutBtn?.addEventListener('click', () => {
  setPat('');
  authSession = { authenticated: false, userLogin: '' };
  ghStatus = { kind: '', text: '', commitUrl: '' };
  setGateStatus('', 'Signed out. Enter your GitHub login and PAT to unlock.');
  applyAuthView();
  showToast('Signed out & locked studio');
});

// Require live PAT verification on load before showing any editor UI
(async function boot() {
  const savedPat = getPat().trim();
  if (!savedPat) {
    applyAuthView();
    return;
  }
  populateGateFields();
  setGateStatus('', 'Verifying stored GitHub PAT…');
  try {
    await verifyAndUnlock({
      expectedLogin: ghCfg.expectedLogin,
      owner: ghCfg.owner,
      repo: ghCfg.repo,
      branch: ghCfg.branch,
      path: ghCfg.path,
      pat: savedPat,
      rememberMode: ghCfg.rememberMode
    });
    setGateStatus('', '');
  } catch (err) {
    setPat('');
    authSession = { authenticated: false, userLogin: '' };
    setGateStatus('err', `Session locked (${err.message}). Re-enter your GitHub PAT.`);
    applyAuthView();
  }
})();
