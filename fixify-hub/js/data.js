// ===== FIXIFY HUB — BACKEND / DATA LAYER =====

let ADMIN_USER = localStorage.getItem('fh_adminUser') || 'admin';
let ADMIN_PASS = localStorage.getItem('fh_adminPass') || 'admin123';

let isAdmin = false;
let adminLoggedIn = false;
let currentStep = 1;
let karmaScore = 78;
let nextId = 1007;

const notificationsData = [
  { id: 1, text: 'Your issue FH-1003 has been resolved.', time: '2 hours ago', read: false },
  { id: 2, text: 'FH-1002 status changed to Dispatched.', time: '1 day ago', read: false },
  { id: 3, text: 'Community milestone: 5 issues reported.', time: '3 days ago', read: true }
];

const issues = [
  {
    id: 'FH-1001', name: 'Ali Khan', category: 'Pot Hole',
    desc: 'Large pothole on Main Blvd near sector 5, approximately 2 feet wide. Several vehicles have been damaged.',
    location: 'Main Blvd, Sector 5', status: 'Submitted', priority: 'Medium', date: '2026-04-28',
    photo: '', afterPhoto: '',
    log: [{ action: 'Submitted', time: 'Apr 28, 10:30 AM', by: 'Ali Khan' }]
  },
  {
    id: 'FH-1002', name: 'Sara Ahmed', category: 'Broken Streetlight',
    desc: 'Streetlight completely out on Elm Street. Very dangerous at night, multiple complaints from residents.',
    location: 'Elm Street, Block 3', status: 'Dispatched', priority: 'High', date: '2026-04-29',
    photo: '', afterPhoto: '',
    log: [
      { action: 'Submitted', time: 'Apr 29, 2:15 PM', by: 'Sara Ahmed' },
      { action: 'Reviewed', time: 'Apr 29, 4:00 PM', by: 'Admin' },
      { action: 'Dispatched', time: 'Apr 30, 9:00 AM', by: 'Admin — Crew #7 assigned' }
    ]
  },
  {
    id: 'FH-1003', name: 'Ali Khan', category: 'Overgrown Vegetation',
    desc: 'Park hedges blocking the entire sidewalk, forcing pedestrians onto the road.',
    location: 'Central Park, Gate 2', status: 'Resolved', priority: 'Low', date: '2026-04-25',
    photo: '', afterPhoto: 'after.jpg',
    log: [
      { action: 'Submitted', time: 'Apr 25, 11:00 AM', by: 'Ali Khan' },
      { action: 'Reviewed', time: 'Apr 25, 3:00 PM', by: 'Admin' },
      { action: 'Dispatched', time: 'Apr 26, 8:00 AM', by: 'Admin — Grounds crew' },
      { action: 'Resolved', time: 'Apr 27, 5:00 PM', by: 'Admin — Verified on site' }
    ]
  },
  {
    id: 'FH-1004', name: 'Ali Khan', category: 'Illegal Dumping',
    desc: 'Construction waste illegally dumped near the riverbank. Environmental hazard.',
    location: 'Riverside Road, Near Bridge', status: 'Reviewed', priority: 'High', date: '2026-04-30',
    photo: '', afterPhoto: '',
    log: [
      { action: 'Submitted', time: 'Apr 30, 8:00 AM', by: 'Ali Khan' },
      { action: 'Reviewed', time: 'Apr 30, 2:00 PM', by: 'Admin — Flagged as high priority' }
    ]
  },
  {
    id: 'FH-1005', name: 'Fatima Noor', category: 'Water Leak',
    desc: 'Major water pipe leak flooding the street. Water wastage is significant.',
    location: 'Street 14, F-8/3', status: 'Submitted', priority: 'High', date: '2026-05-01',
    photo: '', afterPhoto: '',
    log: [{ action: 'Submitted', time: 'May 1, 9:00 AM', by: 'Fatima Noor' }]
  },
  {
    id: 'FH-1006', name: 'Omar Raza', category: 'Graffiti',
    desc: 'Offensive graffiti on the public library wall.',
    location: 'City Library, G-9', status: 'Resolved', priority: 'Low', date: '2026-04-20',
    photo: '', afterPhoto: 'after.jpg',
    log: [
      { action: 'Submitted', time: 'Apr 20, 3:00 PM', by: 'Omar Raza' },
      { action: 'Reviewed', time: 'Apr 21, 10:00 AM', by: 'Admin' },
      { action: 'Resolved', time: 'Apr 22, 4:00 PM', by: 'Admin — Cleaned by maintenance' }
    ]
  }
];

// ===== PRIORITY ENGINE =====
function getPriority(cat) {
  if (['Broken Streetlight', 'Illegal Dumping', 'Water Leak'].includes(cat)) return 'High';
  if (['Pot Hole', 'Damaged Sidewalk', 'Noise Complaint'].includes(cat)) return 'Medium';
  return 'Low';
}

function prioTag(p) {
  const cls = p === 'High' ? 'tag-high' : p === 'Medium' ? 'tag-med' : 'tag-low';
  return `<span class="tag ${cls}">${p}</span>`;
}

function statusPill(s) {
  const cls = {
    Submitted: 'pill-sub', Reviewed: 'pill-rev', Dispatched: 'pill-dis',
    Resolved: 'pill-res', Duplicate: 'pill-dup', Rejected: 'pill-rej'
  };
  return `<span class="pill ${cls[s] || 'pill-sub'}">${s}</span>`;
}

function statusIcon(s) {
  return { Submitted: '○', Reviewed: '◎', Dispatched: '◈', Resolved: '◉', Duplicate: '⊘', Rejected: '✕' }[s] || '○';
}

// ===== ADMIN AUTH =====
function attemptLogin() {
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const err = document.getElementById('loginErr');
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    adminLoggedIn = true;
    document.getElementById('loginModal').classList.add('hidden');
    activateAdmin();
    showToast('Login successful. Welcome back.', 'success');
  } else {
    err.style.display = 'block';
    const box = document.querySelector('.modal-box');
    box.classList.add('shake');
    setTimeout(() => box.classList.remove('shake'), 400);
  }
}

function adminLogout() {
  isAdmin = false;
  adminLoggedIn = false;
  // handled by caller pages
}

function changeUsername() {
  const cur = document.getElementById('setCurrentUser').value.trim();
  const nw = document.getElementById('setNewUser').value.trim();
  if (!cur || !nw) { showToast('Please fill in both fields.', 'warn'); return; }
  if (cur !== ADMIN_USER) { showToast('Current username is incorrect.', 'error'); return; }
  if (nw.length < 3) { showToast('Username must be at least 3 characters.', 'warn'); return; }
  ADMIN_USER = nw;
  localStorage.setItem('fh_adminUser', nw);
  document.getElementById('dispAdminUser').textContent = nw;
  document.getElementById('setCurrentUser').value = '';
  document.getElementById('setNewUser').value = '';
  showToast('Username updated successfully.', 'success');
}

function changePassword() {
  const cur = document.getElementById('setCurrentPass').value;
  const nw = document.getElementById('setNewPass').value;
  const cf = document.getElementById('setConfirmPass').value;
  if (!cur || !nw || !cf) { showToast('Please fill in all fields.', 'warn'); return; }
  if (cur !== ADMIN_PASS) { showToast('Current password is incorrect.', 'error'); return; }
  if (nw.length < 4) { showToast('Password must be at least 4 characters.', 'warn'); return; }
  if (nw !== cf) { showToast('New passwords do not match.', 'error'); return; }
  ADMIN_PASS = nw;
  localStorage.setItem('fh_adminPass', nw);
  document.getElementById('setCurrentPass').value = '';
  document.getElementById('setNewPass').value = '';
  document.getElementById('setConfirmPass').value = '';
  showToast('Password updated successfully.', 'success');
}

// ===== REPORT SUBMIT =====
function submitReport() {
  let cat = document.getElementById('rCategory').value;
  if (!cat) { showToast('Please select a category.', 'warn'); return; }
  if (cat === 'Other') {
    cat = document.getElementById('rOtherCategory').value;
    if (!cat) { showToast('Please specify the issue type.', 'warn'); return; }
  }
  const name = document.getElementById('rName').value.trim();
  if (!name) { showToast('Please enter your name.', 'warn'); return; }
  const desc = document.getElementById('rDesc').value.trim();
  if (!desc) { showToast('Please describe the issue.', 'warn'); return; }

  localStorage.setItem('fh_userName', name);
  const issue = {
    id: 'FH-' + nextId++, name, category: cat, desc,
    location: document.getElementById('rLocation').value || 'Location not specified',
    status: 'Submitted', priority: getPriority(cat),
    date: new Date().toISOString().slice(0, 10),
    photo: '', afterPhoto: '',
    log: [{ action: 'Submitted', time: new Date().toLocaleString(), by: name }]
  };
  issues.unshift(issue);
  karmaScore = Math.min(100, karmaScore + 5);
  return issue;
}

// ===== ADMIN ACTIONS =====
function advanceStatus(id) {
  const i = issues.find(x => x.id === id);
  const flow = ['Submitted', 'Reviewed', 'Dispatched', 'Resolved'];
  const idx = flow.indexOf(i.status);
  if (idx < flow.length - 1) {
    i.status = flow[idx + 1];
    i.log.push({ action: i.status, time: new Date().toLocaleString(), by: 'Admin' });
  }
  return i;
}

function resolveIssue(id) {
  const i = issues.find(x => x.id === id);
  i.status = 'Resolved';
  i.afterPhoto = 'after.jpg';
  i.log.push({ action: 'Resolved', time: new Date().toLocaleString(), by: 'Admin — Issue verified' });
  return i;
}

function markDuplicate(id) {
  const i = issues.find(x => x.id === id);
  i.status = 'Duplicate';
  i.log.push({ action: 'Marked as Duplicate', time: new Date().toLocaleString(), by: 'Admin' });
  return i;
}

function rejectIssue(id) {
  const i = issues.find(x => x.id === id);
  i.status = 'Rejected';
  i.log.push({ action: 'Rejected', time: new Date().toLocaleString(), by: 'Admin — Insufficient evidence' });
  return i;
}

function assignCrew(id) {
  const i = issues.find(x => x.id === id);
  i.status = 'Dispatched';
  const crew = Math.floor(Math.random() * 20 + 1);
  i.log.push({ action: 'Dispatched', time: new Date().toLocaleString(), by: `Admin — Crew #${crew} assigned` });
  return i;
}

// ===== TOAST =====
function showToast(text, type = 'info') {
  const colors = { success: '#0d9488', warn: '#f59e0b', error: '#ef4444', info: '#6366f1' };
  const t = document.createElement('div');
  t.className = 'toast';
  t.style.borderLeftColor = colors[type] || colors.info;
  t.innerHTML = `<span>${text}</span>`;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('toast-out'), 2700);
  setTimeout(() => t.remove(), 3100);
}
