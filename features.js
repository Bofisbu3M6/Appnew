/* ============================================================
   features.js — Tính năng + Toast thông báo riêng từng chức năng
   ============================================================ */

const FeatureState = {};

const FEATURE_DEFS = {
  aimassist: {
    onTitle: '🎯 Aim Assist BẬT',
    onMsg:   'Hệ thống tự động kéo tầm về phía địch. Độ chính xác tăng mạnh!',
    offTitle:'🎯 Aim Assist TẮT',
    offMsg:  'Aim Assist đã vô hiệu hoá. Tự ngắm thủ công.',
    onType:  'success', offType: 'warn',
  },
  aimhold: {
    onTitle: '🔒 Aim Hold BẬT',
    onMsg:   'Tầm ngắm được giữ ổn định khi bắn liên tục. Giảm độ lắc tối đa!',
    offTitle:'🔒 Aim Hold TẮT',
    offMsg:  'Chế độ giữ tầm đã dừng.',
    onType:  'success', offType: 'warn',
  },
  antirecoil: {
    onTitle: '💥 Anti Recoil BẬT',
    onMsg:   'Bù độ giật đang hoạt động! Súng ổn định hơn khi bắn liên tục.',
    offTitle:'💥 Anti Recoil TẮT',
    offMsg:  'Chống giật đã tắt. Kiểm soát thủ công.',
    onType:  'success', offType: 'warn',
  },
  sensitivity: {
    onTitle: '📐 Sensitivity Tuning BẬT',
    onMsg:   'Độ nhạy đang được tối ưu theo preset. Cảm giác ngắm mượt hơn!',
    offTitle:'📐 Sensitivity Tuning TẮT',
    offMsg:  'Độ nhạy trở về mặc định của game.',
    onType:  'success', offType: 'warn',
  },
  headtracking: {
    onTitle: '🎯 Head Tracking BẬT',
    onMsg:   'Khoá tầm vào đầu đối thủ! Tỉ lệ headshot tăng mạnh.',
    offTitle:'🎯 Head Tracking TẮT',
    offMsg:  'Head Tracking đã dừng.',
    onType:  'success', offType: 'warn',
  },
  scope: {
    onTitle: '🔭 Scope Optimizer BẬT',
    onMsg:   'Tự động tối ưu độ nhạy scope 2x / 4x / 8x khi zoom!',
    offTitle:'🔭 Scope Optimizer TẮT',
    offMsg:  'Scope Optimizer đã dừng.',
    onType:  'success', offType: 'warn',
  },
  fpsbooster: {
    onTitle: '⚡ FPS Booster BẬT',
    onMsg:   () => `FPS tăng cường từ ~${deviceRand('fps')} → ${Math.min(deviceRand('fps',8,15), Device.maxFPS)} FPS. Giảm frame drop tối đa!`,
    offTitle:'⚡ FPS Booster TẮT',
    offMsg:  'FPS Booster đã dừng hoạt động.',
    onType:  'success', offType: 'warn',
  },
  networkbooster: {
    onTitle: '🌐 Network Booster BẬT',
    onMsg:   () => { const p = randRange(8,22), old = randRange(35,85); return `Mạng tối ưu! Ping ${old}ms → ${p}ms. Giảm lag & packet loss!`; },
    offTitle:'🌐 Network Booster TẮT',
    offMsg:  'Network Booster đã dừng.',
    onType:  'success', offType: 'warn',
  },
  batterysaver: {
    onTitle: '🔋 Battery Saver BẬT',
    onMsg:   'Đang tiết kiệm pin! Giảm ~30% tiêu thụ điện khi chơi game.',
    offTitle:'🔋 Battery Saver TẮT',
    offMsg:  'Battery Saver tắt. Hiệu suất tối đa.',
    onType:  'success', offType: 'info',
  },
  teleportfix: {
    onTitle: '🛡️ Teleport Fix BẬT',
    onMsg:   'Đang khắc phục teleport! Vị trí nhân vật ổn định khi lag cao.',
    offTitle:'🛡️ Teleport Fix TẮT',
    offMsg:  'Teleport Fix đã dừng.',
    onType:  'success', offType: 'warn',
  },
};

/* -------- TOAST -------- */
let _toastTimers = {};

function showToast(title, msg, type = 'info', duration = 4200) {
  const c   = document.getElementById('toast-container');
  if (!c) return;
  const id  = 'tk' + Date.now() + Math.random().toString(36).slice(2,6);
  const ico = { success:'✅', warn:'⚠️', error:'❌', info:'ℹ️' }[type] || 'ℹ️';
  const el  = document.createElement('div');
  el.className = `toast-item ${type}`;
  el.id = id;
  el.innerHTML = `
    <div class="toast-icon">${ico}</div>
    <div>
      <div class="toast-title">${title}</div>
      ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
    </div>`;
  el.onclick = () => _dismissToast(id);
  c.appendChild(el);
  _toastTimers[id] = setTimeout(() => _dismissToast(id), duration);
  const all = c.querySelectorAll('.toast-item');
  if (all.length > 4) _dismissToast(all[0].id);
}

function _dismissToast(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.animation = 'tOut .25s ease forwards';
  clearTimeout(_toastTimers[id]);
  setTimeout(() => el && el.remove(), 260);
}

/* -------- TOGGLE (AIM LAB page) -------- */
function featureToggle(id, btn) {
  btn.classList.toggle('on');
  const isOn = btn.classList.contains('on');
  FeatureState[id] = isOn;
  _fireToast(id, isOn);
  _syncFeatureBtn(id, isOn);
  updateFeatCount();
}

/* -------- TOGGLE (Features page) -------- */
function featureToggleById(id, btn) {
  btn.classList.toggle('on');
  const isOn = btn.classList.contains('on');
  FeatureState[id] = isOn;
  _fireToast(id, isOn);
  _syncAimLabBtn(id, isOn);
  updateFeatCount();
}

function _fireToast(id, isOn) {
  const def = FEATURE_DEFS[id];
  if (!def) return;
  const msg = typeof (isOn ? def.onMsg : def.offMsg) === 'function'
    ? (isOn ? def.onMsg() : def.offMsg())
    : (isOn ? def.onMsg : def.offMsg);
  showToast(isOn ? def.onTitle : def.offTitle, msg, isOn ? def.onType : def.offType);
}

function _syncFeatureBtn(id, isOn) {
  const btn = document.getElementById('feat-tgl-' + id);
  if (btn) { btn.classList.toggle('on', isOn); }
}

function _syncAimLabBtn(id, isOn) {
  const btn = document.getElementById('tgl-' + id);
  if (btn) { btn.classList.toggle('on', isOn); }
}

function updateFeatCount() {
  const n = Object.values(FeatureState).filter(Boolean).length;
  const el = document.getElementById('s-feat');
  if (el) el.textContent = n;
}

/* -------- BUILD FEATURES LIST -------- */
const FEAT_LIST = [
  { id:'fpsbooster',    nm:'FPS Booster',     ds:'Tăng FPS · Giảm giật lag',           ico:'fi-c', def:true,  badge:null,  svg:'<path d="M13 2L4.09 12.37A1 1 0 0 0 5 14h6l-2 8 8.91-10.37A1 1 0 0 0 17 10h-6l2-8z" fill="currentColor"/>' },
  { id:'aimassist',     nm:'Aim Assist',       ds:'Hỗ trợ kéo tầm tự nhiên khi ngắm',  ico:'fi-g', def:true,  badge:null,  svg:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>' },
  { id:'antirecoil',    nm:'Anti Recoil',      ds:'Giảm độ giật khi bắn liên tục',      ico:'fi-o', def:false, badge:'vip', svg:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
  { id:'networkbooster',nm:'Network Booster',  ds:'Tối ưu mạng · Giảm ping',            ico:'fi-p', def:true,  badge:null,  svg:'<path d="M1.42 9a16 16 0 0 1 21.16 0M5 12.55a11 11 0 0 1 14.08 0M10.73 15.5a6 6 0 0 1 2.54 0M12 19h.01"/>' },
  { id:'batterysaver',  nm:'Battery Saver',    ds:'Tiết kiệm pin khi chơi game',         ico:'fi-g', def:true,  badge:null,  svg:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>' },
  { id:'headtracking',  nm:'Head Tracking',    ds:'Bám đầu đối thủ tự động',             ico:'fi-r', def:false, badge:'vip', svg:'<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/>' },
  { id:'teleportfix',   nm:'Teleport Fix',     ds:'Giảm teleport · Ổn định vị trí',      ico:'fi-c', def:false, badge:'new', svg:'<circle cx="12" cy="12" r="10"/><path d="M8 12l2 2 4-4"/>' },
  { id:'scope',         nm:'Scope Optimizer',  ds:'Tối ưu độ nhạy scope mọi cấp',        ico:'fi-p', def:false, badge:'vip', svg:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>' },
];

function buildFeaturesList() {
  const el = document.getElementById('features-list');
  if (!el) return;
  el.innerHTML = FEAT_LIST.map(f => {
    FeatureState[f.id] = f.def;
    const badgeHtml = f.badge === 'vip' ? '<span class="tag-vip">VIP</span>'
                    : f.badge === 'new' ? '<span class="tag-new">NEW</span>' : '';
    return `
      <div class="feat-row">
        <div class="feat-left">
          <div class="feat-ico ${f.ico}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${f.svg}</svg>
          </div>
          <div>
            <div class="feat-nm">${f.nm}</div>
            <div class="feat-ds">${f.ds}</div>
          </div>
        </div>
        <div class="feat-right">
          ${badgeHtml}
          <button class="toggle ${f.def ? 'on' : ''}" id="feat-tgl-${f.id}" onclick="featureToggleById('${f.id}',this)"></button>
        </div>
      </div>`;
  }).join('');
}

/* -------- OPT BUTTONS & PRESETS -------- */
function selOpt(btn) {
  btn.closest('.btn-grp').querySelectorAll('.bopt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

const PRESETS = [
  { nm:'Cân bằng', v:[100,80,70,55,40]   },
  { nm:'Sniper',   v:[60,50,40,30,20]    },
  { nm:'Rush',     v:[155,120,100,80,55] },
  { nm:'Pro',      v:[110,90,75,60,45]   },
];

function selectPreset(btn, idx) {
  document.querySelectorAll('.prs-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const p = PRESETS[idx];
  [1,2,3,4,5].forEach((n,i) => {
    const sl = document.getElementById('sl'+n);
    if (sl) { sl.value = p.v[i]; updateSlider(sl, 'sv'+n); }
  });
  showToast('📐 Preset đã áp dụng',
    `${p.nm} — Tổng ${p.v[0]} / ADS ${p.v[1]} / 2x ${p.v[2]} / 4x ${p.v[3]} / 8x ${p.v[4]}`,
    'success', 3500);
}

function updateSlider(el, valId) {
  const v = document.getElementById(valId);
  if (v) v.textContent = el.value;
  const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
  el.style.background = `linear-gradient(to right,var(--cyan) ${pct}%,var(--toff) ${pct}%)`;
}
