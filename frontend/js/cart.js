/**
 * Badam Bliss – Cart Operations
 */

/**
 * Add product to cart session
 */
async function addProductToCart(productId, name, price, image) {
  const qtyCounter = document.getElementById('qty-counter');
  const qty = qtyCounter ? parseInt(qtyCounter.textContent) : 1;

  // Search if item already in local list
  const existing = state.cart.find(item => item.productId === productId);

  if (existing) {
    existing.quantity += qty;
  } else {
    state.cart.push({
      productId,
      name,
      price,
      image,
      quantity: qty
    });
  }

  localStorage.setItem('cart', JSON.stringify(state.cart));
  updateCartBadge();

  // Sync to database if logged in
  if (state.token) {
    try {
      const itemsPayload = state.cart.map(i => ({ productId: i.productId, quantity: i.quantity }));
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({ items: itemsPayload })
      });
    } catch (err) {
      console.warn("Could not sync added item to database:", err.message);
    }
  }

  alert(`${qty} x ${name} added to cart successfully!`);
}

/**
 * Render Cart page list
 */
function renderCartItems(listId, summaryId) {
  const listContainer = document.getElementById(listId);
  const summaryContainer = document.getElementById(summaryId);
  
  if (!listContainer || !summaryContainer) return;

  if (state.cart.length === 0) {
    listContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">Your cart is empty. Explore our premium badam milk in the Catalog!</p>';
    summaryContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No items to calculate.</p>';
    return;
  }

  let subtotal = 0;
  listContainer.innerHTML = state.cart.map((item, index) => {
    const lineTotal = item.price * item.quantity;
    subtotal += lineTotal;
    return `
      <div style="display: flex; gap: 1.5rem; align-items: center; background: #fff; padding: 1.2rem; border-radius: var(--radius-sm); border: 1px solid var(--glass-border); margin-bottom: 1rem;">
        <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
        <div style="flex-grow: 1;">
          <h4 style="font-weight:700; font-size:1.1rem; color:var(--text-dark);">${item.name}</h4>
          <p style="color:var(--text-muted); font-size:0.9rem;">Price: ₹${item.price}</p>
        </div>
        <div style="display:flex; align-items:center; border: 1px solid var(--glass-border); border-radius:var(--radius-sm); overflow:hidden;">
          <button onclick="updateCartQty(${index}, -1)" style="border:none; background:none; padding: 0.4rem 0.8rem; cursor:pointer; font-weight:bold;">-</button>
          <span style="padding: 0 0.5rem; font-weight:bold;">${item.quantity}</span>
          <button onclick="updateCartQty(${index}, 1)" style="border:none; background:none; padding: 0.4rem 0.8rem; cursor:pointer; font-weight:bold;">+</button>
        </div>
        <div style="min-width: 80px; text-align: right; font-weight:800; font-size:1.1rem;">
          ₹${lineTotal}
        </div>
        <button onclick="removeCartItem(${index})" style="border:none; background:none; color:var(--error-rose); font-size: 1.2rem; cursor:pointer; margin-left: 1rem;">🗑</button>
      </div>
    `;
  }).join('');

  // Read points balance for point-redemption option
  const pointsAvailable = state.user ? state.user.rewardPoints : 0;
  
  summaryContainer.innerHTML = `
    <div class="glass-panel" style="padding: 2rem;">
      <h3 style="font-family:'Playfair Display', serif; margin-bottom: 1.5rem;">Cart Summary</h3>
      <div style="display:flex; justify-content:space-between; margin-bottom:0.8rem; font-size:1.05rem;">
        <span>Subtotal</span>
        <span style="font-weight:700;">₹${subtotal}</span>
      </div>
      
      ${state.user ? `
        <div style="border-top: 1px solid var(--glass-border); margin: 1rem 0; padding-top: 1rem;">
          <label class="form-label">Redeem Reward Points (10 pts = ₹1)</label>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:0.5rem;">Available Points: <strong>${pointsAvailable} pts</strong></p>
          <div style="display:flex; gap:0.5rem;">
            <input type="number" id="points-to-redeem" min="0" max="${pointsAvailable}" step="10" placeholder="0" class="form-input" style="padding:0.5rem;">
            <button onclick="applyPointsDiscount(${subtotal})" class="btn-primary" style="padding:0.5rem 1rem; font-size:0.85rem;">Apply</button>
          </div>
          <span id="points-error" style="color:var(--error-rose); font-size:0.8rem; display:none;"></span>
        </div>
      ` : `
        <p style="font-size:0.85rem; color:var(--text-muted); background:#fcfaf6; border:1px dashed var(--glass-border); padding:0.8rem; border-radius:var(--radius-sm); margin: 1rem 0;">
          <a href="login.html" style="color:var(--accent-saffron); font-weight:700;">Log in</a> to earn and redeem reward points!
        </p>
      `}

      <div style="display:flex; justify-content:space-between; margin-bottom:0.8rem; font-size:1.05rem;" id="points-discount-row">
        <span>Points Discount</span>
        <span style="font-weight:700; color:var(--cardamom-green);">-₹0</span>
      </div>

      <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; font-size:1.25rem; font-weight:800; border-top:1px solid var(--glass-border); padding-top:1rem;">
        <span>Estimated Total</span>
        <span id="estimated-total">₹${subtotal}</span>
      </div>
      
      <button onclick="proceedToCheckout()" class="btn-primary" style="width:100%; padding:1rem; font-size:1.05rem;">Proceed to Checkout</button>
    </div>
  `;
}

/**
 * Increment / Decrement quantity inside cart
 */
async function updateCartQty(index, dir) {
  state.cart[index].quantity += dir;
  if (state.cart[index].quantity <= 0) {
    state.cart.splice(index, 1);
  }

  localStorage.setItem('cart', JSON.stringify(state.cart));
  updateCartBadge();
  renderCartItems('cart-items-list', 'cart-summary-panel');

  if (state.token) {
    try {
      const itemsPayload = state.cart.map(i => ({ productId: i.productId, quantity: i.quantity }));
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({ items: itemsPayload })
      });
    } catch (err) {
      console.warn("Could not sync updated cart qty:", err.message);
    }
  }
}

/**
 * Delete item from cart list
 */
async function removeCartItem(index) {
  state.cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(state.cart));
  updateCartBadge();
  renderCartItems('cart-items-list', 'cart-summary-panel');

  if (state.token) {
    try {
      const itemsPayload = state.cart.map(i => ({ productId: i.productId, quantity: i.quantity }));
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({ items: itemsPayload })
      });
    } catch (err) {
      console.warn("Could not sync deleted item from database:", err.message);
    }
  }
}

/**
 * Calculate and apply discount points
 */
let appliedPoints = 0;

function applyPointsDiscount(subtotal) {
  const input = document.getElementById('points-to-redeem');
  const errorEl = document.getElementById('points-error');
  if (!input) return;

  const points = parseInt(input.value) || 0;
  const available = state.user ? state.user.rewardPoints : 0;

  if (points > available) {
    errorEl.textContent = `Insufficient points. Max: ${available}`;
    errorEl.style.display = 'block';
    return;
  }
  if (points < 0) {
    errorEl.textContent = 'Invalid points amount.';
    errorEl.style.display = 'block';
    return;
  }

  errorEl.style.display = 'none';
  appliedPoints = points;

  const discount = points / 10;
  let newTotal = subtotal - discount;
  if (newTotal < 0) newTotal = 0;

  document.getElementById('points-discount-row').innerHTML = `
    <span>Points Discount</span>
    <span style="font-weight:700; color:var(--cardamom-green);">-₹${discount}</span>
  `;
  document.getElementById('estimated-total').textContent = `₹${newTotal}`;
  localStorage.setItem('pointsRedeemed', appliedPoints);
}

/**
 * Route user forward to checkout
 */
function proceedToCheckout() {
  if (!state.token) {
    window.location.href = 'login.html?redirect=checkout.html';
    return;
  }
  window.location.href = 'checkout.html';
}
