/**
 * Auth Module - Session management, guards, helpers
 */

// =============================================
// SESSION MANAGEMENT
// =============================================
const authModule = {
  // Save token and user data after login
  saveSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Get current user from localStorage
  getUser() {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  },

  // Check if logged in
  isLoggedIn() {
    return !!localStorage.getItem('token');
  },

  // Check if admin
  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  // Check if HOD
  isHOD() {
    const user = this.getUser();
    return user && user.role === 'hod';
  },

  // Check if teacher
  isTeacher() {
    const user = this.getUser();
    return user && user.role === 'teacher';
  },

  // Logout
  logout() {
    localStorage.clear();
    window.location.href = '/select-role.html?flow=login';
  },

  // Admin/HOD logout
  adminLogout() {
    localStorage.clear();
    window.location.href = '/select-role.html?flow=login';
  },

  // Teacher logout
  teacherLogout() {
    localStorage.clear();
    window.location.href = '/select-role.html?flow=login';
  },

  // Get user initials for avatar
  getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  },

  // Time ago utility
  timeAgo(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString('en-IN');
  },

  // Format date nicely
  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }
};

// =============================================
// PAGE GUARDS
// =============================================
function requireAuth() {
  if (!authModule.isLoggedIn()) {
    window.location.href = '/select-role.html?flow=login';
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!authModule.isLoggedIn() || (authModule.getUser().role !== 'admin' && authModule.getUser().role !== 'hod')) {
    window.location.href = '/select-role.html?flow=login';
    return false;
  }
  return true;
}

function requireTeacher() {
  if (!authModule.isLoggedIn() || !authModule.isTeacher()) {
    window.location.href = '/select-role.html?flow=login';
    return false;
  }
  return true;
}

function redirectIfLoggedIn() {
  if (authModule.isLoggedIn()) {
    const user = authModule.getUser();
    if (user.role === 'admin' || user.role === 'hod') {
      window.location.href = '/admin/admin-dashboard.html';
    } else if (user.role === 'teacher') {
      window.location.href = '/teacher/teacher-dashboard.html';
    } else {
      window.location.href = '/student-dashboard.html';
    }
  }
}

// =============================================
// UI HELPERS
// =============================================
function showToast(message, type = 'success', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type !== 'success' ? type : ''}`;
  toast.innerHTML = `
    <span style="font-size:20px">${icons[type] || icons.info}</span>
    <div style="flex:1">
      <div style="font-weight:600;font-size:14px">${message}</div>
    </div>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;cursor:pointer;font-size:18px;color:#9ca3af;">×</button>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

function showLoading(containerId, message = 'Loading...') {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `<div class="loading-overlay"><div class="spinner"></div></div>`;
}

function showEmpty(containerId, title = 'Nothing here yet', subtitle = '') {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">📭</div>
      <h4>${title}</h4>
      <p>${subtitle}</p>
    </div>
  `;
}

function setButtonLoading(btn, loading = true) {
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;margin:0"></span> Loading...';
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.originalText || 'Submit';
    btn.disabled = false;
  }
}

// Status badge HTML
function statusBadge(status) {
  const map = {
    pending: 'badge-pending',
    in_progress: 'badge-in-progress',
    resolved: 'badge-resolved',
    approved: 'badge-approved',
    rejected: 'badge-rejected'
  };
  const labels = {
    pending: '🕐 Pending',
    in_progress: '⚙️ In Progress',
    resolved: '✅ Resolved',
    approved: '✅ Approved',
    rejected: '❌ Rejected'
  };
  return `<span class="badge-pill ${map[status] || 'badge-info'}">${labels[status] || status}</span>`;
}

function categoryBadge(cat) {
  const labels = {
    classroom: '🏫 Classroom',
    teacher: '👨‍🏫 Teacher',
    transport: '🚌 Transport',
    fees: '💰 Fees',
    other: '📌 Other'
  };
  return `<span class="badge-pill badge-${cat}">${labels[cat] || cat}</span>`;
}

// Populate nav user info
function populateUserInfo() {
  const user = authModule.getUser();
  if (!user) return;

  const nameEls = document.querySelectorAll('.user-display-name');
  const initialsEls = document.querySelectorAll('.user-initials');
  const courseEls = document.querySelectorAll('.user-course');
  const rollEls = document.querySelectorAll('.user-roll');

  nameEls.forEach(el => el.textContent = user.name || 'Student');
  initialsEls.forEach(el => el.textContent = authModule.getInitials(user.name));
  courseEls.forEach(el => el.textContent = user.course || '');
  rollEls.forEach(el => el.textContent = user.roll_number || '');
}

// Sidebar mobile toggle
function initSidebar() {
  const hamburger = document.getElementById('hamburger-btn');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('show');
    });
  }
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }
}

// Tab switching
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.tab;
      const group = btn.dataset.group || 'default';

      document.querySelectorAll(`.tab-btn[data-group="${group}"]`).forEach(b => b.classList.remove('active'));
      document.querySelectorAll(`.tab-content[data-group="${group}"]`).forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const content = document.getElementById(targetId);
      if (content) content.classList.add('active');
    });
  });
}

// Load unread notification count in header
async function loadUnreadCount() {
  try {
    const res = await API.Notifications.unreadCount();
    const badge = document.getElementById('notif-badge');
    if (badge) {
      if (res.count > 0) {
        badge.textContent = res.count;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
  } catch (e) {}
}

// Export globals
window.authModule = authModule;
window.requireAuth = requireAuth;
window.requireAdmin = requireAdmin;
window.redirectIfLoggedIn = redirectIfLoggedIn;
window.showToast = showToast;
window.showLoading = showLoading;
window.showEmpty = showEmpty;
window.setButtonLoading = setButtonLoading;
window.statusBadge = statusBadge;
window.categoryBadge = categoryBadge;
window.populateUserInfo = populateUserInfo;
window.initSidebar = initSidebar;
window.initTabs = initTabs;
window.loadUnreadCount = loadUnreadCount;
