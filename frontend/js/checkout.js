/**
 * Badam Bliss – Checkout Logic
 */

let finalSubtotal = 0;
let pointsDiscount = 0;
let pointsToRedeem = 0;
let grandTotal = 0;

/**
 * Pre-populate address options and calculate billing
 */
async function initCheckoutPage(formId, summaryId) {
  const formContainer = document.getElementById(formId);
  const summaryContainer = document.getElementById(summaryId);

  if (!formContainer || !summaryContainer) return;

  // Retrieve checkout variables
  pointsToRedeem = parseInt(localStorage.getItem('pointsRedeemed')) || 0;
  pointsDiscount = pointsToRedeem / 10;

  // Compute cart subtotal
  finalSubtotal = state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  // Render billing breakdown
  grandTotal = finalSubtotal - pointsDiscount;
  if (grandTotal < 0) grandTotal = 0;

  summaryContainer.innerHTML = `
    <div class="glass-panel" style="padding: 2rem;">
      <h3 style="font-family:'Playfair Display', serif; margin-bottom:1.5rem;">Your Order</h3>
      <div style="max-height: 200px; overflow-y:auto; margin-bottom:1.5rem;">
        ${state.cart.map(item => `
          <div style="display:flex; justify-content:space-between; margin-bottom:0.8rem; font-size:0.95rem; color:var(--text-dark);">
            <span>${item.name} <strong>x${item.quantity}</strong></span>
            <span>₹${item.price * item.quantity}</span>
          </div>
        `).join('')}
      </div>

      <div style="border-top:1px solid var(--glass-border); padding-top:1rem; margin-bottom:0.5rem; display:flex; justify-content:space-between; font-size:1rem;">
        <span>Subtotal</span>
        <span>₹${finalSubtotal}</span>
      </div>

      ${pointsToRedeem > 0 ? `
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:1rem; color:var(--cardamom-green);">
          <span>Points Discount (${pointsToRedeem} pts)</span>
          <span>-₹${pointsDiscount}</span>
        </div>
      ` : ''}

      <div style="display:flex; justify-content:space-between; font-size:1.2rem; font-weight:800; border-top:1px solid var(--glass-border); padding-top:1rem; margin-top:0.5rem;">
        <span>Total Bill</span>
        <span>₹${grandTotal}</span>
      </div>
    </div>
  `;

  // Preload profile address values
  try {
    const res = await apiFetch('/auth/profile');
    if (res.success && res.user.addresses && res.user.addresses.length > 0) {
      const defAddress = res.user.addresses.find(addr => addr.isDefault) || res.user.addresses[0];
      
      document.getElementById('shipping-street').value = defAddress.street || '';
      document.getElementById('shipping-city').value = defAddress.city || '';
      document.getElementById('shipping-state').value = defAddress.state || '';
      document.getElementById('shipping-zip').value = defAddress.zipCode || '';
    }
  } catch (err) {
    console.warn("Failed to load pre-saved addresses:", err.message);
  }
}

/**
 * Handle Order Placement API Request
 */
async function placeOrder(e) {
  e.preventDefault();

  const street = document.getElementById('shipping-street').value;
  const city = document.getElementById('shipping-city').value;
  const stateVal = document.getElementById('shipping-state').value;
  const zipCode = document.getElementById('shipping-zip').value;
  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

  if (!street || !city || !stateVal || !zipCode) {
    alert('Please enter complete shipping address fields.');
    return;
  }

  const orderPayload = {
    items: state.cart.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    })),
    shippingAddress: {
      street,
      city,
      state: stateVal,
      zipCode
    },
    paymentMethod,
    pointsRedeemed: pointsToRedeem
  };

  try {
    const res = await apiFetch('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });

    if (res.success && res.order) {
      // Clear temp storage variables
      localStorage.removeItem('pointsRedeemed');
      
      // Update global cart state
      state.cart = [];
      localStorage.setItem('cart', JSON.stringify([]));
      updateCartBadge();

      if (paymentMethod === 'Card' && grandTotal > 0) {
        // Redirect to payment gateway
        window.location.href = `payment.html?orderId=${res.order._id}&total=${grandTotal}`;
      } else {
        // Cash on delivery or free order, redirect to confirmation directly
        window.location.href = `orderConfirmation.html?orderId=${res.order._id}`;
      }
    }
  } catch (err) {
    alert(`Checkout error: ${err.message}`);
  }
}
