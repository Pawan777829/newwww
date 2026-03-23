/**
 * API Module - Centralized fetch wrapper
 * Handles all HTTP requests to the backend
 */

const API_BASE = '/api';

// =============================================
// HTTP UTILITY
// =============================================
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  // Don't set Content-Type for FormData
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  // Redirect to login on unauthorized
  if (response.status === 401 && !endpoint.includes('/login') && !endpoint.includes('/admin-login') && !endpoint.includes('/teacher-login')) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.clear();
    if (user.role === 'admin' || user.role === 'hod') {
      window.location.href = '/admin/admin-login.html';
    } else if (user.role === 'teacher') {
      window.location.href = '/teacher/teacher-login.html';
    } else {
      window.location.href = '/login.html';
    }
    throw new Error('Session expired');
  }

  if (!response.ok) {
    throw new Error(data.message || `HTTP error ${response.status}`);
  }

  return data;
}

// =============================================
// AUTH API
// =============================================
const Auth = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  adminLogin: (data) => request('/auth/admin-login', { method: 'POST', body: JSON.stringify(data) }),
  teacherLogin: (data) => request('/auth/teacher-login', { method: 'POST', body: JSON.stringify(data) }),
  teacherRegister: (data) => request('/auth/teacher-register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me')
};

// =============================================
// COMPLAINTS API
// =============================================
const Complaints = {
  create: (formData) => request('/complaints', { method: 'POST', body: formData }),
  my: () => request('/complaints/my'),
  all: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([,v]) => v)).toString();
    return request(`/complaints${qs ? '?' + qs : ''}`);
  },
  updateStatus: (id, data) => request(`/complaints/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  stats: () => request('/complaints/stats'),
  public: () => request('/complaints/public')
};

// =============================================
// SUGGESTIONS API
// =============================================
const Suggestions = {
  create: (data) => request('/suggestions', { method: 'POST', body: JSON.stringify(data) }),
  list: () => request('/suggestions'),
  my: () => request('/suggestions/my'),
  all: () => request('/suggestions/all'),
  approve: (id) => request(`/suggestions/${id}/approve`, { method: 'PUT' }),
  reject: (id) => request(`/suggestions/${id}/reject`, { method: 'PUT' })
};

// =============================================
// VOTES API
// =============================================
const Votes = {
  cast: (data) => request('/votes', { method: 'POST', body: JSON.stringify(data) }),
  get: (suggestionId) => request(`/votes/${suggestionId}`)
};

// =============================================
// DONATIONS API
// =============================================
const Donations = {
  create: (data) => request('/donations', { method: 'POST', body: JSON.stringify(data) }),
  list: (category) => request(`/donations/list${category ? '?category=' + category : ''}`),
  all: () => request('/donations'),
  updateStatus: (id, status) => request(`/donations/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
};

// =============================================
// NOTIFICATIONS API
// =============================================
const Notifications = {
  send: (data) => request('/notifications', { method: 'POST', body: JSON.stringify(data) }),
  my: () => request('/notifications'),
  unreadCount: () => request('/notifications/unread-count'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => request('/notifications/mark-all-read', { method: 'PUT' }),
  adminAll: () => request('/notifications/admin/all')
};

// Export for use in pages
window.API = { Auth, Complaints, Suggestions, Votes, Donations, Notifications };

// =============================================
// UI HELPERS (available globally)
// =============================================
function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  if (isLoading) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
  } else {
    btn.disabled = false;
    // Restore original text (requires storing it beforehand or being specific)
    // For simplicity, we'll use a generic text or expect it to be reset by the caller.
    // This part might need to be more robust based on the button's original content.
    if (btn.id === 'submit-btn') {
        if (document.getElementById('admin-login-form')) btn.innerHTML = '<i class="fas fa-shield-alt"></i> Admin Sign In';
        else if (document.getElementById('teacher-login-form')) btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Teacher Sign In';
        else btn.innerHTML = 'Submit';
    }
  }
}

function showToast(message, type = 'info') {
  // This is a placeholder for a more sophisticated toast library like Toastify or Notyf
  console.log(`[${type.toUpperCase()}] ${message}`);
  // A simple alert for now, can be replaced with a proper UI element
  // alert(message);
}
