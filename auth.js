// ============================================================
// auth.js – Authentication helpers (localStorage-based)
// ============================================================

// Seed a default admin account
(function seedAdmin() {
  const users = JSON.parse(localStorage.getItem('dma_users') || '[]');
  const exists = users.find(u => u.username === 'admin');
  if (!exists) {
    users.push({ username: 'admin', email: 'admin@dma.local', password: 'admin123' });
    localStorage.setItem('dma_users', JSON.stringify(users));
  }
})();

function authRegister(username, email, password) {
  const users = JSON.parse(localStorage.getItem('dma_users') || '[]');
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, message: 'Username already exists. Please choose another.' };
  }
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, message: 'Email already registered. Please sign in.' };
  }
  users.push({ username, email, password });
  localStorage.setItem('dma_users', JSON.stringify(users));
  return { success: true };
}

function authLogin(username, password) {
  const users = JSON.parse(localStorage.getItem('dma_users') || '[]');
  const user = users.find(
    u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );
  if (!user) return { success: false, message: 'Invalid username or password.' };
  localStorage.setItem('dma_currentUser', JSON.stringify({ username: user.username, email: user.email }));
  return { success: true, user };
}

function authLogout() {
  localStorage.removeItem('dma_currentUser');
  window.location.href = 'index.html';
}

function getLoggedInUser() {
  const raw = localStorage.getItem('dma_currentUser');
  return raw ? JSON.parse(raw) : null;
}

function requireAuth() {
  const user = getLoggedInUser();
  if (!user) window.location.href = 'index.html';
  return user;
}

// ============================================================
// Toast notification helper
// ============================================================
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3200);
}
