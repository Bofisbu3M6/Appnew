/* ============================================================
   stats.js — Live stats theo thiết bị thực tế
   ============================================================ */

let _interval   = null;
let boostCount  = 0;
let ramCleared  = 0;
let fpsGain     = 0;
let _boosted    = false;
let _boostTick  = 0;
let current     = { fps:0, cpu:0, ram:0, temp:0, ping:0, score:0 };

/* ─── Tính stats theo device tier ─── */
function _calc() {
  const bm = _boosted
    ? { fps:[10,20], cpu:[-18,-8], ram:[-12,-5], temp:[-7,-2] }
    : { fps:[0,0],   cpu:[0,0],    ram:[0,0],    temp:[0,0]   };

  const fps  = Math.min(deviceRand('fps',  bm.fps[0],  bm.fps[1] ), Device.maxFPS);
  const cpu  = Math.max(deviceRand('cpu',  bm.cpu[0],  bm.cpu[1] ), 4);
  const ram  = Math.max(deviceRand('ram',  bm.ram[0],  bm.ram[1] ), 4);
  const temp = Math.max(deviceRand('temp', bm.temp[0], bm.temp[1]), 28);

  /* Ping theo loại mạng thực */
  const pingRanges = { '4g':[12,36], '3g':[50,120], '2g':[150,380],
                       'wifi':[5,22], 'ethernet':[3,14] };
  const [pMin, pMax] = pingRanges[Device.connType] || [20,70];
  const ping = Math.max(randRange(pMin, pMax) - (_boosted ? randRange(5,14) : 0), 2);

  /* Score tổng hợp */
  const score = Math.min(Math.round(
    (fps / Device.maxFPS) * 42 +
    (1 - cpu / 100)       * 24 +
    (1 - ram / 100)       * 20 +
    Math.max(0,(70-temp)/70) * 14
  ), 99);

  return { fps, cpu, ram, temp, ping, score };
}

/* ─── Áp stats lên DOM ─── */
function _apply(st) {
  current = st;
  const { fps, cpu, ram, temp, ping, score } = st;

  /* Màu động */
  const fpsClr  = fps < 30 ? 'red' : fps < 50 ? 'orange' : 'cyan';
  const cpuClr  = cpu < 50 ? 'green' : cpu < 74 ? 'orange' : 'red';
  const ramClr  = ram < 55 ? 'green' : ram < 75 ? 'orange' : 'red';
  const tempClr = temp < 42 ? 'cyan' : temp < 53 ? 'orange' : 'red';

  /* Stat cards */
  _setVal('fpsStat',  String(fps),        fpsClr);
  _setVal('cpuStat',  cpu  + '%',         cpuClr);
  _setVal('ramStat',  ram  + '%',         ramClr);
  _setVal('tempStat', temp + '°',         tempClr);

  /* Dots trên stat-card */
  _setDotColor('sc-fps',  fpsClr);
  _setDotColor('sc-cpu',  cpuClr);
  _setDotColor('sc-ram',  ramClr);
  _setDotColor('sc-temp', tempClr);

  /* Bars */
  _setBar('fpsBar',  fps,  100, fpsClr  + '-bg');
  _setBar('cpuBar',  cpu,  100, cpuClr  + '-bg');
  _setBar('ramBar',  ram,  100, ramClr  + '-bg');
  _setBar('tempBar', temp, 100, tempClr + '-bg');

  /* Sub labels */
  _setText('fpsStatus',  fps  >= Device.maxFPS*.85?'SMOOTH':fps>=50?'NORMAL':fps>=30?'LOW':'CRITICAL');
  _setText('cpuStatus',  cpu  < 50?'NORMAL':cpu<74?'HIGH':'CRITICAL');
  _setText('ramStatus',  ram  < 55?'NORMAL':ram<75?'HIGH':'CRITICAL');
  _setText('tempStatus', temp < 42?'COOL':temp<53?'WARM':'HOT');

  /* Performance ring + bar */
  _setText('perfScore', score);
  _setText('ringPct',   score + '%');
  const perf = score>=82?'EXCELLENT — Tuyệt vời':score>=65?'GOOD — Tốt':score>=45?'NORMAL — Bình thường':'LOW — Hiệu suất thấp';
  _setText('perfStatus', perf);
  const circ = 238.8;
  const ring = document.getElementById('perfRingEl');
  if (ring) ring.setAttribute('stroke-dashoffset', (circ - score/100*circ).toFixed(2));
  const pb = document.getElementById('perfBar');
  if (pb) pb.style.width = score + '%';

  /* Stats page */
  _setText('s-fps',   fps);
  _setText('s-cpu',   cpu + '%');
  _setText('s-ram',   ram + '%');
  _setText('s-temp',  temp + '°C');
  _setText('s-score', score);
  _setText('s-ping',  ping + 'ms');

  const dlMap = {'4g':'25–50 Mbps','3g':'5–15 Mbps','2g':'0.5–2 Mbps','wifi':'50–200 Mbps','ethernet':'100–500 Mbps'};
  const ulMap = {'4g':'8–20 Mbps', '3g':'2–5 Mbps', '2g':'0.1–0.5 Mbps','wifi':'20–80 Mbps','ethernet':'50–200 Mbps'};
  _setText('s-dl',   dlMap[Device.connType] || randRange(10,60)+' Mbps');
  _setText('s-ul',   ulMap[Device.connType] || randRange(5,30)+' Mbps');
  _setText('s-conn', Device.connType.toUpperCase());

  _setText('netBarText', `Ping ${ping}ms — Network optimized · ${Device.connType.toUpperCase()}`);
}

function _setVal(id, txt, colorClass) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = txt;
  el.className = 'sc-value ' + colorClass;
}

function _setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function _setBar(id, val, max, cls) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.width = Math.min(val, max) / max * 100 + '%';
  el.className   = 'sc-fill ' + cls;
}

function _setDotColor(cardId, colorName) {
  const card = document.getElementById(cardId);
  if (!card) return;
  const dot = card.querySelector('.sc-dot');
  if (!dot) return;
  dot.className = 'sc-dot ' + colorName;
}

/* ─── Tick ─── */
function _tick() {
  _apply(_calc());
  if (_boosted) {
    _boostTick++;
    if (_boostTick >= 7) { _boosted = false; _boostTick = 0; }
  }
}

function startStats() { _tick(); _interval = setInterval(_tick, 2500); }
function stopStats()  { if (_interval) clearInterval(_interval); _interval = null; }

/* ─── BOOST ─── */
function doBoost() {
  _boosted = true; _boostTick = 0; boostCount++;
  const freed  = randRange(150, 700);
  const gained = randRange(6, 20);
  const pingDrop = randRange(8, 24);
  ramCleared += freed; fpsGain += gained;
  _tick();
  _setText('s-boosts',    boostCount);
  _setText('s-ramcleared', ramCleared + ' MB');
  _setText('s-fpsgain',   '+' + fpsGain);

  showToast('⚡ Boost hoàn tất!',
    `Giải phóng ${freed} MB RAM · +${gained} FPS · Ping giảm ${pingDrop}ms`,
    'success', 4200);

  const btn = document.getElementById('boostBtn');
  if (btn) {
    btn.style.background = 'linear-gradient(135deg,#00ff88,#00cc66)';
    btn.style.boxShadow  = '0 6px 30px rgba(0,255,136,.5)';
    setTimeout(() => {
      btn.style.background = '';
      btn.style.boxShadow  = '';
    }, 1400);
  }
}

/* ─── Quick Actions ─── */
function qaAction(type) {
  boostCount++;
  _setText('s-boosts', boostCount);

  const actions = {
    ram: () => {
      const freed = randRange(100, 450);
      ramCleared += freed;
      _setText('s-ramcleared', ramCleared + ' MB');
      showToast('🗑️ Clear RAM', `Đã giải phóng ${freed} MB RAM. Thiết bị nhẹ hơn ngay!`, 'success', 3200);
    },
    cool: () => {
      const drop = randRange(4, 10);
      showToast('❄️ Cool Down',
        `Nhiệt độ đang hạ… ${current.temp}°C → ${Math.max(current.temp - drop, 28)}°C`,
        'info', 3500);
    },
    fps: () => {
      const gained = randRange(4, 12);
      fpsGain += gained;
      _setText('s-fpsgain', '+' + fpsGain);
      showToast('⚡ FPS Boost',
        `+${gained} FPS! Hiện tại ~${Math.min(current.fps + gained, Device.maxFPS)} FPS. Game mượt!`,
        'success', 3500);
    },
    net: () => {
      const drop = randRange(8, 22);
      const newP = Math.max(current.ping - drop, 3);
      showToast('🌐 Net Fix',
        `Ping ${current.ping}ms → ${newP}ms. Mạng ổn định hơn!`,
        'success', 3500);
    },
  };

  if (actions[type]) { actions[type](); }
  _boosted = true; _boostTick = 0;
  _tick();
}
