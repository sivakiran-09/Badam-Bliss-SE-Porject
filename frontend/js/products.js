/**
 * Badam Bliss – Catalog & Product Pages JavaScript
 */

/**
 * Fetch and Render Product Grid
 */
async function loadCatalog(containerId, filters = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Loading products...';

  try {
    // Build query params
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'All') {
      params.append('category', filters.category);
    }
    if (filters.isSugarFree) {
      params.append('isSugarFree', 'true');
    }
    if (filters.search) {
      params.append('search', filters.search);
    }

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch(`/products${queryStr}`);

    if (!res.success || res.products.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No delicious badam milk found matching these parameters.</p>';
      return;
    }

    // Load user favorites if logged in
    let favList = [];
    if (state.token) {
      const favRes = await apiFetch('/auth/profile');
      if (favRes.success) {
        favList = favRes.user.favorites || [];
      }
    }

    container.innerHTML = res.products.map(product => {
      const isFav = favList.includes(product._id);
      return `
        <div class="product-card">
          <div class="product-card-img">
            <img src="${product.image || 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?q=80&w=600&auto=format&fit=crop'}" alt="${product.name}">
            <button class="fav-btn ${isFav ? 'active' : ''}" onclick="event.preventDefault(); toggleFavoriteItem('${product._id}', this)">
              <i class="${isFav ? 'fas' : 'far'} fa-heart">♥</i>
            </button>
          </div>
          <div class="product-card-info">
            <span class="product-category">${product.category}</span>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-footer">
              <span class="product-price">₹${product.price}</span>
              <a href="product.html?id=${product._id}" class="btn-primary" style="font-size:0.85rem; padding: 0.5rem 1rem;">View Details</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading catalog: ${error.message}</p>`;
  }
}

/**
 * Fetch and Render Product Details Page
 */
async function loadProductDetails(productId, detailContainerId) {
  const container = document.getElementById(detailContainerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Loading product specifications...';

  try {
    const res = await apiFetch(`/products/${productId}`);
    if (!res.success || !res.product) {
      container.innerHTML = '<p>Product specifications not found.</p>';
      return;
    }

    const product = res.product;
    
    // Check if favorited
    let isFav = false;
    if (state.token) {
      const favRes = await apiFetch('/auth/profile');
      if (favRes.success) {
        isFav = (favRes.user.favorites || []).includes(product._id);
      }
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: start;">
        <div style="border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--glass-shadow); border: 4px solid var(--pure-white);">
          <img src="${product.image}" alt="${product.name}" style="width:100%; height:auto; object-fit:cover; display:block;">
        </div>
        <div class="glass-panel" style="padding: 2.5rem;">
          <span class="product-category" style="font-size:0.9rem; letter-spacing:1px;">${product.category}</span>
          <h1 style="font-family:'Playfair Display', serif; font-size: 2.2rem; margin: 0.5rem 0 1rem 0;">${product.name}</h1>
          <p style="font-size: 1.3rem; font-weight:800; color:var(--accent-saffron); margin-bottom: 1.5rem;">₹${product.price} <span style="font-size:0.85rem; color:var(--text-muted); font-weight:400;">(includes eco glass bottle deposit of ₹${product.bottleReturnDeposit})</span></p>
          
          <h4 style="margin-bottom:0.5rem; font-weight:600;">Description:</h4>
          <p style="color:var(--text-muted); margin-bottom: 1.5rem;">${product.description}</p>
          
          <h4 style="margin-bottom:0.5rem; font-weight:600;">Ingredients:</h4>
          <div style="display:flex; gap: 0.5rem; flex-wrap:wrap; margin-bottom: 2rem;">
            ${product.ingredients.map(ing => `<span class="badge-item" style="font-size:0.8rem; padding: 0.3rem 0.8rem;">${ing}</span>`).join('')}
            ${product.isSugarFree ? '<span class="badge-item" style="background:#e8f8f5; color:#1abc9c; font-size:0.8rem;">Sugar-Free</span>' : ''}
          </div>

          <div style="display:flex; gap: 1rem; align-items:center;">
            <div style="display:flex; align-items:center; border: 1px solid var(--glass-border); border-radius:var(--radius-sm); background:var(--pure-white); overflow:hidden;">
              <button onclick="decrementQty()" style="border:none; background:none; padding: 0.7rem 1.2rem; font-size:1.1rem; cursor:pointer; font-weight:bold;">-</button>
              <span id="qty-counter" style="padding: 0 1rem; font-weight:bold; font-size:1.1rem;">1</span>
              <button onclick="incrementQty(${product.stock})" style="border:none; background:none; padding: 0.7rem 1.2rem; font-size:1.1rem; cursor:pointer; font-weight:bold;">+</button>
            </div>
            <button onclick="addProductToCart('${product._id}', '${product.name}', ${product.price}, '${product.image}')" class="btn-primary" style="flex-grow:1; padding:0.9rem 1.5rem; font-size:1rem;">Add to Cart</button>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-top:1rem;">Stock Status: <span style="font-weight:bold; color: ${product.stock > 0 ? 'var(--cardamom-green)' : 'var(--error-rose)'}">${product.stock > 0 ? `${product.stock} bottles available` : 'Temporarily Out of Stock'}</span></p>
        </div>
      </div>
    `;

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading product detail: ${error.message}</p>`;
  }
}

// Helpers for Single Product Qty
function decrementQty() {
  const el = document.getElementById('qty-counter');
  let val = parseInt(el.textContent);
  if (val > 1) {
    el.textContent = val - 1;
  }
}

function incrementQty(maxStock) {
  const el = document.getElementById('qty-counter');
  let val = parseInt(el.textContent);
  if (val < maxStock) {
    el.textContent = val + 1;
  }
}

/**
 * Toggle Item Favorited
 */
async function toggleFavoriteItem(productId, buttonEl) {
  if (!state.token) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const res = await apiFetch('/auth/favorites/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });

    if (res.success) {
      const icon = buttonEl.querySelector('i');
      if (res.message.includes('added')) {
        buttonEl.classList.add('active');
        icon.className = 'fas fa-heart';
        icon.textContent = '♥';
      } else {
        buttonEl.classList.remove('active');
        icon.className = 'far fa-heart';
        icon.textContent = '♥';
      }
    }
  } catch (error) {
    console.error("Favorite toggle failed:", error.message);
  }
}

/**
 * Load Favorites page lists
 */
async function loadFavoritesList(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Loading favorite products...';

  try {
    const res = await apiFetch('/auth/favorites');
    if (!res.success || res.favorites.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">You haven\'t favorited any badam milk flavors yet!</p>';
      return;
    }

    container.innerHTML = res.favorites.map(product => `
      <div class="product-card">
        <div class="product-card-img">
          <img src="${product.image}" alt="${product.name}">
          <button class="fav-btn active" onclick="event.preventDefault(); toggleFavoriteItem('${product._id}', this); this.closest('.product-card').remove();">
            <i class="fas fa-heart">♥</i>
          </button>
        </div>
        <div class="product-card-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">₹${product.price}</span>
            <a href="product.html?id=${product._id}" class="btn-primary" style="font-size:0.85rem; padding: 0.5rem 1rem;">View Details</a>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading favorites: ${error.message}</p>`;
  }
}
