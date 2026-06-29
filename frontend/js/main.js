/**
 * Badam Bliss – Main Shared JavaScript Utilities
 */

// Configure base API URL dynamically. If served by our Node backend, relative URLs suffice.
const API_BASE = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? '/api'
  : 'https://badam-bliss-backend.onrender.com/api';

/**
 * Global state containers
 */
const state = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || '',
  cart: JSON.parse(localStorage.getItem('cart')) || []
};

/**
 * Standard fetch wrapper with auth header pre-loaded
 */
async function apiFetch(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (state.token) {
    headers['Authorization'] = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { message: text || response.statusText };
  }

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
}

/**
 * Update the shopping cart header count badge
 */
function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const totalCount = state.cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = totalCount;
    badge.style.display = totalCount > 0 ? 'flex' : 'none';
  }
}

/**
 * Update user login status in navigation
 */
function renderNavigation() {
  const authNav = document.getElementById('auth-nav-links');
  if (!authNav) return;

  if (state.user) {
    let dashboardLink = 'dashboard.html';
    if (state.user.role === 'admin') {
      dashboardLink = 'adminDashboard.html';
    }

    authNav.innerHTML = `
      <li><a href="catalog.html">Catalog</a></li>
      <li><a href="favorites.html">Favorites</a></li>
      <li><a href="${dashboardLink}">Dashboard</a></li>
      <li><a href="#" id="logout-btn">Logout (${state.user.name.split(' ')[0]})</a></li>
    `;

    document.getElementById('logout-btn').addEventListener('click', (e) => {
      e.preventDefault();
      logoutUser();
    });
  } else {
    authNav.innerHTML = `
      <li><a href="catalog.html">Catalog</a></li>
      <li><a href="login.html">Login</a></li>
      <li><a href="register.html" class="btn-primary" style="color:#fff;">Sign Up</a></li>
    `;
  }
}

/**
 * Handle Logout
 */
function logoutUser() {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('cart');
  state.user = null;
  state.token = '';
  state.cart = [];
  window.location.href = 'index.html';
}

/**
 * Load cart from database if logged in, else use local storage
 */
async function syncCart() {
  if (state.token) {
    try {
      const res = await apiFetch('/cart');
      if (res.success && res.cart) {
        // Format items to simplify, guard against null populated productId
        state.cart = res.cart.items
          .filter(item => item.productId && typeof item.productId === 'object')
          .map(item => ({
            productId: item.productId._id || item.productId,
            name: item.productId.name,
            price: item.productId.price,
            image: item.productId.image,
            quantity: item.quantity
          }));
        localStorage.setItem('cart', JSON.stringify(state.cart));
      }
    } catch (err) {
      console.warn("Failed to sync cart with backend:", err.message);
    }
  }
  updateCartBadge();
}

/**
 * Global alert popup helper
 */
function showAlert(elementId, message, type = 'success') {
  const alertEl = document.getElementById(elementId);
  if (alertEl) {
    alertEl.className = `alert-box alert-${type}`;
    alertEl.textContent = message;
    alertEl.style.display = 'block';
    setTimeout(() => {
      alertEl.style.display = 'none';
    }, 5000);
  }
}

// Automatically execute navigation setup on page load
document.addEventListener('DOMContentLoaded', () => {
  renderNavigation();
  syncCart();
});

const heroTitle = document.querySelector(".hero-title");

document.addEventListener("mousemove", (e) => {

  const x = (window.innerWidth / 2 - e.clientX) / 25;

  const y = (window.innerHeight / 2 - e.clientY) / 25;

  heroTitle.style.transform =
    `rotateY(${x}deg) rotateX(${y}deg)`;

});