/* ============================================
   DATE CALCULATOR PWA — APP LOGIC
   ============================================ */

// ---- Bengali number converter ----
const BN_DIGITS = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
function toBN(n) {
  return String(Math.abs(Math.round(n))).replace(/\d/g, d => BN_DIGITS[d]);
}

// ---- Bengali month names ----
const BN_MONTHS = [
  'জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন',
  'জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'
];

const BN_WEEKDAYS = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];

function formatBNDate(date) {
  return `${toBN(date.getDate())} ${BN_MONTHS[date.getMonth()]} ${toBN(date.getFullYear())}`;
}

function formatENDate(date) {
  return date.toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' });
}

// ---- Today badge ----
function updateTodayBadge() {
  const today = new Date();
  document.getElementById('todayBadge').textContent =
    `আজ: ${formatBNDate(today)}`;
}
updateTodayBadge();

// ---- Tab switching ----
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ---- Set default dates ----
function todayISO() {
  return new Date().toISOString().split('T')[0];
}

document.getElementById('diffEnd').value     = todayISO();
document.getElementById('ageCheckDate').value = todayISO();
document.getElementById('addDate').value      = todayISO();

// ---- Utility: show error ----
function showError(containerId, msg) {
  const box = document.getElementById(containerId);
  box.style.display = 'block';
  box.innerHTML = `<div class="error-msg">⚠️ ${msg}</div>`;
}

// ============================================
// TAB 1: DATE DIFFERENCE
// ============================================
function calcDiff() {
  const s = document.getElementById('diffStart').value;
  const e = document.getElementById('diffEnd').value;
  const resultBox = document.getElementById('diffResult');

  if (!s || !e) { showError('diffResult', 'দুটো তারিখই দিন'); return; }

  const start = new Date(s);
  const end   = new Date(e);

  if (isNaN(start) || isNaN(end)) { showError('diffResult', 'তারিখ সঠিক নয়'); return; }

  const sign = end >= start ? 1 : -1;
  const [d1, d2] = sign === 1 ? [start, end] : [end, start];

  // Total days
  const totalMs   = d2 - d1;
  const totalDays = Math.round(totalMs / 86400000);

  // Exact years/months/days
  let yy = d2.getFullYear() - d1.getFullYear();
  let mm = d2.getMonth()    - d1.getMonth();
  let dd = d2.getDate()     - d1.getDate();

  if (dd < 0) {
    mm--;
    const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
    dd += prevMonth.getDate();
  }
  if (mm < 0) { yy--; mm += 12; }

  // Update DOM
  document.getElementById('diffDays').textContent   = toBN(totalDays);
  document.getElementById('diffWeeks').textContent  = toBN(Math.floor(totalDays / 7));
  document.getElementById('diffMonths').textContent = toBN(yy * 12 + mm);
  document.getElementById('diffYears').textContent  = toBN(Math.floor(totalDays / 365.25));

  const dir = sign === 1 ? 'পরে' : 'আগে';
  let summary = `${formatBNDate(d1)} থেকে ${formatBNDate(d2)} পর্যন্ত`;
  if (yy > 0 || mm > 0 || dd > 0) {
    summary += `<br><strong>${toBN(yy)} বছর ${toBN(mm)} মাস ${toBN(dd)} দিন</strong>`;
  }
  if (totalDays === 0) summary = '⚡ দুটো তারিখ একই!';

  document.getElementById('diffSummary').innerHTML = summary;

  // Extra info chips
  const weekday1 = BN_WEEKDAYS[d1.getDay()];
  const weekday2 = BN_WEEKDAYS[d2.getDay()];
  const hours    = totalDays * 24;
  const mins     = hours * 60;

  document.getElementById('diffExtra').innerHTML = `
    <span>শুরু: ${weekday1}</span>
    <span>শেষ: ${weekday2}</span>
    <span>${toBN(hours)} ঘণ্টা</span>
    <span>${toBN(mins)} মিনিট</span>
  `;

  resultBox.style.display = 'block';
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// TAB 2: AGE CALCULATOR
// ============================================
function setAgeToday() {
  document.getElementById('ageCheckDate').value = todayISO();
}

function calcAge() {
  const bVal = document.getElementById('birthDate').value;
  const cVal = document.getElementById('ageCheckDate').value;
  const resultBox = document.getElementById('ageResult');

  if (!bVal || !cVal) { showError('ageResult', 'জন্মতারিখ এবং চেক তারিখ দিন'); return; }

  const birth = new Date(bVal);
  const check = new Date(cVal);

  if (isNaN(birth) || isNaN(check)) { showError('ageResult', 'তারিখ সঠিক নয়'); return; }

  if (birth > check) { showError('ageResult', 'জন্মতারিখ চেক তারিখের পরে হতে পারে না'); return; }

  // Exact age
  let yy = check.getFullYear() - birth.getFullYear();
  let mm = check.getMonth()    - birth.getMonth();
  let dd = check.getDate()     - birth.getDate();

  if (dd < 0) {
    mm--;
    const prev = new Date(check.getFullYear(), check.getMonth(), 0);
    dd += prev.getDate();
  }
  if (mm < 0) { yy--; mm += 12; }

  // Total counts
  const totalDays   = Math.round((check - birth) / 86400000);
  const totalWeeks  = Math.floor(totalDays / 7);
  const totalMonths = yy * 12 + mm;
  const totalHours  = totalDays * 24;

  document.getElementById('ageYears').textContent  = toBN(yy);
  document.getElementById('ageMonths').textContent = toBN(mm);
  document.getElementById('ageDays').textContent   = toBN(dd);

  document.getElementById('ageExtras').innerHTML = `
    <div class="age-extra-chip">মোট দিন: <strong>${toBN(totalDays)}</strong></div>
    <div class="age-extra-chip">মোট সপ্তাহ: <strong>${toBN(totalWeeks)}</strong></div>
    <div class="age-extra-chip">মোট মাস: <strong>${toBN(totalMonths)}</strong></div>
    <div class="age-extra-chip">মোট ঘণ্টা: <strong>${toBN(totalHours)}</strong></div>
  `;

  // Next birthday
  let nextBday = new Date(check.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBday <= check) nextBday.setFullYear(nextBday.getFullYear() + 1);
  const daysToNext = Math.round((nextBday - check) / 86400000);

  let nextBdayHTML = '';
  if (daysToNext === 0) {
    nextBdayHTML = `🎂 আজই জন্মদিন! শুভ জন্মদিন! 🎉`;
  } else {
    nextBdayHTML = `🎂 পরবর্তী জন্মদিন ${formatBNDate(nextBday)} — আর মাত্র ${toBN(daysToNext)} দিন বাকি`;
  }
  document.getElementById('nextBday').innerHTML = nextBdayHTML;

  resultBox.style.display = 'block';
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// TAB 3: ADD / SUBTRACT
// ============================================
function setAddToday() {
  document.getElementById('addDate').value = todayISO();
}

function calcAddSub() {
  const dVal = document.getElementById('addDate').value;
  const op   = document.getElementById('addOp').value;
  const yy   = parseInt(document.getElementById('addYears').value)  || 0;
  const mm   = parseInt(document.getElementById('addMonths').value) || 0;
  const dd   = parseInt(document.getElementById('addDays').value)   || 0;
  const resultBox = document.getElementById('addResult');

  if (!dVal) { showError('addResult', 'শুরুর তারিখ দিন'); return; }

  const base = new Date(dVal);
  if (isNaN(base)) { showError('addResult', 'তারিখ সঠিক নয়'); return; }

  if (yy === 0 && mm === 0 && dd === 0) { showError('addResult', 'কমপক্ষে একটি মান দিন'); return; }

  const sign = op === 'add' ? 1 : -1;

  // Apply years and months first, then days
  const result = new Date(base);
  result.setFullYear(result.getFullYear() + sign * yy);
  result.setMonth(result.getMonth()       + sign * mm);
  result.setDate(result.getDate()         + sign * dd);

  document.getElementById('addResultDate').textContent = formatBNDate(result);

  const opWord = op === 'add' ? 'যোগ করে' : 'বিয়োগ করে';
  let parts = [];
  if (yy) parts.push(`${toBN(yy)} বছর`);
  if (mm) parts.push(`${toBN(mm)} মাস`);
  if (dd) parts.push(`${toBN(dd)} দিন`);

  document.getElementById('addSummary').textContent =
    `${formatBNDate(base)} থেকে ${parts.join(', ')} ${opWord} পাওয়া তারিখ`;

  const weekday = BN_WEEKDAYS[result.getDay()];
  const totalAddedDays = Math.abs(Math.round((result - base) / 86400000));

  document.getElementById('addWeekInfo').innerHTML =
    `${weekday} &nbsp;•&nbsp; মোট ${toBN(totalAddedDays)} দিনের পার্থক্য`;

  resultBox.style.display = 'block';
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============================================
// PWA: SERVICE WORKER REGISTRATION
// ============================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.log('SW error:', err));
  });
}

// ============================================
// PWA: INSTALL PROMPT
// ============================================
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const banner = document.getElementById('installBanner');
  if (!localStorage.getItem('pwa-dismissed')) {
    banner.style.display = 'flex';
  }
});

document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('installBanner').style.display = 'none';
});

document.getElementById('dismissBtn').addEventListener('click', () => {
  document.getElementById('installBanner').style.display = 'none';
  localStorage.setItem('pwa-dismissed', '1');
});
