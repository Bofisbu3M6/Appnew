/* ============================================================
   app.js — Khởi động, Navigation, Admin Panel
   ============================================================ */

let currentUser = null;

/* ━━━ KEY SCREEN ━━━ */
function toggleKeyVis() {
  const inp = document.getElementById('keyInput');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}
function fillKey(k) {
  const inp = document.getElementById('keyInput');
  inp.value = k; inp.focus();
}
function activateKey() {
  const code  = document.getElementById('keyInput').value.trim();
  const errEl = document.getElementById('keyError');
  errEl.textContent = '';
  if (!code) { errEl.textContent = '⚠️ Vui lòng nhập key!'; return; }
  const k = findKey(code);
  if (!k)        { errEl.textContent = '❌ Key không hợp lệ!';    _shakeInput(); return; }
  if (k.expired) { errEl.textContent = '⏰ Key đã hết hạn!';      _shakeInput(); return; }
  currentUser = k;
  enterApp();
}

function _shakeInput() {
  const w = document.querySelector('.ks-inp-wrap');
  if (!w) return;
  w.style.borderColor = 'var(--red)';
  w.style.boxShadow   = '0 0 0 3px rgba(255,69,58,.18)';
  setTimeout(() => { w.style.borderColor = ''; w.style.boxShadow = ''; }, 700);
}

function enterApp() {
  document.getElementById('key-screen').style.display = 'none';
  _setupDevice();
  _setupUserUI();
  buildFeaturesList();
  _initSliders();
  startStats();
  const tier = { low:'Low-end', mid:'Mid-range', high:'High-end' }[Device.tier];
  showToast('🚀 SPERNEW đã khởi động',
    `${Device.platform} · ${Device.cores} cores · ${Device.ramGB}GB RAM · ${tier}`,
    'success', 4000);
}

function logout() {
  stopStats();
  currentUser = null;
  document.getElementById('keyInput').value = '';
  document.getElementById('key-screen').style.display = 'flex';
  document.querySelectorAll('.nav-btn').forEach((b,i) => b.classList.toggle('active', i===0));
  document.querySelectorAll('.page').forEach((p,i) => p.classList.toggle('active', p.id==='page-home'));
}

/* ━━━ DEVICE SETUP ━━━ */
function _setupDevice() {
  const { platform, cores, ramGB, connType, maxFPS, tier } = Device;
  const tl = { low:'Low-end', mid:'Mid-range', high:'High-end' }[tier];
  const dl = `${platform} · ${cores} cores · ${ramGB}GB RAM · ${tl} · Max ${maxFPS} FPS`;
  setEl('deviceLabel',    dl);
  setEl('deviceInfoStats', dl);
  setEl('s-totram', ramGB + ' GB');
  setEl('s-cores',  cores + ' cores');
  setEl('stDevice', platform);
  setEl('stCores',  cores + ' cores');
  setEl('stRam',    ramGB + ' GB');
  setEl('stNet',    connType.toUpperCase());
}

/* ━━━ USER UI ━━━ */
function _setupUserUI() {
  const u = currentUser;
  if (!u) return;

  const badge   = document.getElementById('keyTypeBadge');
  const vipBar  = document.getElementById('vip-bar');
  const vipText = document.getElementById('vip-bar-text');

  if (u.type === 'admin') {
    badge.textContent = 'ADMIN';
    badge.style.cssText = 'border-color:var(--red);color:var(--red);background:rgba(255,69,58,.08)';
    vipBar.style.background  = 'linear-gradient(90deg,#3a0000,#700000,#3a0000)';
    vipText.textContent = '🔑 ADMIN ACCESS — Full quyền hạn';
    vipText.style.color = 'var(--red)';
    document.getElementById('admin-locked').style.display = 'none';
    document.getElementById('admin-panel').style.display  = 'block';
    const nb = document.getElementById('adminNavBtn');
    if (nb) { nb.style.color = 'var(--orange)'; }
    setEl('adminInfo', 'Key: ' + u.key.slice(0,24) + (u.key.length > 24 ? '…' : ''));
    renderAdminStats(); renderKeyTable();
  } else if (u.type === 'vip') {
    badge.textContent = 'VIP';
    badge.style.cssText = 'border-color:var(--gold);color:var(--gold);background:rgba(255,215,0,.08)';
    vipBar.style.background  = 'linear-gradient(90deg,#5c2d00,#a86000,#5c2d00)';
    vipText.textContent = '👑 VIP ACTIVE | Hết hạn: ' + formatDate(u.expires);
    vipText.style.color = 'var(--gold)';
  } else {
    badge.textContent = 'FREE';
    badge.style.cssText = '';
    vipBar.style.background  = 'linear-gradient(90deg,#111827,#1a2535,#111827)';
    vipText.textContent = '🔓 NORMAL | Hết hạn: ' + formatDate(u.expires) + ' · Còn: ' + daysLeft(u.expires);
    vipText.style.color = 'var(--text2)';
  }

  // Home chip
  const chip = document.getElementById('user-key-info');
  if (chip) chip.style.display = 'flex';
  setEl('keyInfoText', `${u.type.toUpperCase()} · Hết hạn: ${formatDate(u.expires)} · Còn lại: ${daysLeft(u.expires)}`);

  // VIP page
  setEl('vipExpiry', 'Hết hạn: ' + formatDate(u.expires));

  // Settings
  const stKT = document.getElementById('stKeyType');
  if (stKT) {
    stKT.textContent = u.type.toUpperCase();
    stKT.className   = 'ir-r ' + (u.type==='admin'?'red':u.type==='vip'?'gold':'cyan');
  }
  setEl('stExpiry', formatDate(u.expires) + ' (' + daysLeft(u.expires) + ')');
  setEl('stKey',    u.key);
}

/* ━━━ NAVIGATION ━━━ */
function goPage(name, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const pg = document.getElementById('page-' + name);
  if (pg) pg.classList.add('active');
  if (el) el.classList.add('active');
  document.getElementById('content').scrollTop = 0;
}

/* ━━━ ADMIN PANEL ━━━ */
function renderAdminStats() {
  const keys = getKeys();
  setEl('tkTotal', keys.length);
  setEl('tkVip',   keys.filter(k=>k.type==='vip').length);
  setEl('tkNorm',  keys.filter(k=>k.type==='normal').length);
  setEl('tkAdm',   keys.filter(k=>k.type==='admin').length);
  setEl('keyCount', keys.length + ' key');
}

function renderKeyTable() {
  const keys  = getKeys();
  const tbody = document.getElementById('keyTableBody');
  if (!tbody) return;
  tbody.innerHTML = keys.map((k, i) => {
    const exp = k.expires && Date.now() > k.expires;
    const typeCls = { normal:'kt-n', vip:'kt-v', admin:'kt-a' }[k.type] || 'kt-n';
    const protect = k.key === ADMIN_KEY;
    return `
      <tr>
        <td><div class="kcode" title="${k.key}">${k.key.length>20 ? k.key.slice(0,20)+'…' : k.key}</div></td>
        <td><span class="ktag ${typeCls}">${k.type.toUpperCase()}</span></td>
        <td style="color:${exp?'var(--red)':'var(--text2)'}">
          <div style="font-size:11px">${formatDate(k.expires)}</div>
          <div style="font-size:10px;margin-top:2px">${daysLeft(k.expires)}</div>
        </td>
        <td>${protect
          ? '<span style="font-size:10px;color:var(--text3)">🔒</span>'
          : `<button class="btn-del" onclick="deleteKey(${i})">Xóa</button>`}</td>
      </tr>`;
  }).join('');
}

function generateKey() {
  document.getElementById('newKeyInput').value = genRandomKey();
}

function createKey() {
  const code  = document.getElementById('newKeyInput').value.trim();
  const type  = document.getElementById('newKeyType').value;
  const days  = parseInt(document.getElementById('newKeyDays').value) || null;
  const msgEl = document.getElementById('createMsg');

  function showMsg(txt, color) {
    msgEl.textContent   = txt;
    msgEl.style.color   = color;
    msgEl.style.display = 'block';
    setTimeout(() => msgEl.style.display = 'none', 4000);
  }

  if (!code) { showMsg('⚠️ Nhập key hoặc nhấn Auto', 'var(--orange)'); return; }
  const res = addKey(code, type, days);
  if (!res.ok) { showMsg('❌ ' + res.msg, 'var(--red)'); return; }

  renderAdminStats(); renderKeyTable();
  document.getElementById('newKeyInput').value = '';
  document.getElementById('newKeyDays').value  = '';
  showMsg('✅ Tạo thành công: ' + res.key, 'var(--green)');
  showToast('🔑 Key mới tạo', `${type.toUpperCase()} · ${res.key}`, 'success', 4000);
}

function deleteKey(idx) {
  const keys = getKeys();
  const k    = keys[idx];
  if (!k || k.key === ADMIN_KEY) return;
  if (!confirm(`Xóa key này?\n"${k.key}"\nHành động không thể hoàn tác!`)) return;
  if (removeKey(idx)) {
    renderAdminStats(); renderKeyTable();
    showToast('🗑️ Đã xóa key', `${k.type.toUpperCase()} key đã bị xóa.`, 'warn', 3000);
  }
}

/* ━━━ SLIDER INIT ━━━ */
function _initSliders() {
  document.querySelectorAll('.slider').forEach(sl => {
    const pct = ((sl.value - sl.min) / (sl.max - sl.min)) * 100;
    sl.style.background = `linear-gradient(to right,var(--cyan) ${pct}%,var(--toff) ${pct}%)`;
  });
}

/* ━━━ HELPER ━━━ */
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ━━━ BOOT ━━━ */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('keyInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') activateKey();
  });
});
