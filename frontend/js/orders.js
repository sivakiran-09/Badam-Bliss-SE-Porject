/**
 * Badam Bliss – Orders, Tracker, and Confirmation Page JavaScript
 */

/**
 * Render Order History List on Page
 */
async function loadOrderHistory(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Retrieving past orders...';

  try {
    const res = await apiFetch('/orders');
    if (!res.success || res.orders.length === 0) {
      container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:2rem;">You haven\'t placed any orders yet. Visit the catalog to get started!</p>';
      return;
    }

    container.innerHTML = res.orders.map(order => `
      <div style="background:#fff; border:1px solid var(--glass-border); border-radius:var(--radius-sm); padding:1.5rem; margin-bottom:1.5rem; box-shadow:var(--glass-shadow);">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; border-bottom:1px solid #f3eeea; padding-bottom:1rem; margin-bottom:1rem;">
          <div>
            <p style="font-weight:700; color:var(--text-dark);">Order ID: #${order._id}</p>
            <p style="font-size:0.85rem; color:var(--text-muted);">Placed on: ${new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
          <div style="text-align:right;">
            <span class="status-badge status-${order.status.toLowerCase().replace(/\s+/g, '')}">${order.status}</span>
            <p style="font-size:1.15rem; font-weight:800; color:var(--text-dark); margin-top:0.3rem;">Total: ₹${order.total}</p>
          </div>
        </div>
        <div style="margin-bottom:1rem;">
          ${order.items.map(item => `
            <p style="font-size:0.95rem; color:var(--text-muted);">${item.name} <strong style="color:var(--text-dark);">x${item.quantity}</strong> (₹${item.price} each)</p>
          `).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <p style="font-size:0.85rem; color:var(--text-muted);">Delivery to: ${order.shippingAddress.street}, ${order.shippingAddress.city}</p>
          <a href="trackOrder.html?orderId=${order._id}" class="btn-primary" style="font-size:0.8rem; padding:0.4rem 0.8rem;">Track Order</a>
        </div>
      </div>
    `).join('');

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading orders: ${error.message}</p>`;
  }
}

/**
 * Display Order Confirmation page elements
 */
async function loadOrderConfirmation(orderId, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Generating invoice...';

  try {
    const res = await apiFetch(`/orders/${orderId}`);
    if (!res.success || !res.order) {
      container.innerHTML = '<p>Order reference details not found.</p>';
      return;
    }

    const order = res.order;
    container.innerHTML = `
      <div style="text-align:center; margin-bottom:2rem;">
        <span style="font-size:4rem; color:var(--cardamom-green);">✔</span>
        <h2 style="font-family:'Playfair Display', serif; font-size:2.2rem; margin-top:0.5rem;">Thank You For Your Order!</h2>
        <p style="color:var(--text-muted);">Your transaction was successful. We are preparing your fresh chilled badam milk!</p>
      </div>

      <div style="border-top:1px solid var(--glass-border); padding-top:1.5rem; margin-bottom:1.5rem;">
        <p style="font-size:0.95rem; margin-bottom:0.5rem;">Order Reference: <strong>#${order._id}</strong></p>
        <p style="font-size:0.95rem; margin-bottom:0.5rem;">Estimated Delivery: <strong>Within 45 Minutes</strong></p>
        <p style="font-size:0.95rem; margin-bottom:0.5rem;">Shipping Address: <strong>${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.zipCode}</strong></p>
      </div>

      <div style="background:#fcfaf6; border:1px solid var(--glass-border); border-radius:var(--radius-sm); padding:1.2rem; margin-bottom:2rem;">
        <h4 style="margin-bottom:0.8rem; border-bottom:1px solid var(--glass-border); padding-bottom:0.5rem;">Itemized Receipt</h4>
        ${order.items.map(item => `
          <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
            <span>${item.name} x${item.quantity}</span>
            <span>₹${item.price * item.quantity}</span>
          </div>
        `).join('')}
        
        <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:1.1rem; border-top:1px solid var(--glass-border); padding-top:0.8rem; margin-top:0.8rem;">
          <span>Grand Total Paid</span>
          <span>₹${order.total}</span>
        </div>
      </div>

      <div style="display:flex; gap:1rem; justify-content:center;">
        <a href="trackOrder.html?orderId=${order._id}" class="btn-primary">Track Order Progress</a>
        <a href="catalog.html" class="btn-primary" style="background:#fff; color:var(--text-dark); border:1px solid var(--glass-border);">Continue Shopping</a>
      </div>
    `;

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error: ${error.message}</p>`;
  }
}

/**
 * Load tracking details and progress timeline
 */
async function loadOrderTracker(orderId, trackerId) {
  const container = document.getElementById(trackerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Interrogating tracking systems...';

  try {
    const res = await apiFetch(`/orders/${orderId}`);
    if (!res.success || !res.order) {
      container.innerHTML = '<p>Order reference details not found.</p>';
      return;
    }

    const order = res.order;
    const statusSteps = ['Pending', 'Processing', 'Out for Delivery', 'Delivered'];
    const currentStepIndex = statusSteps.indexOf(order.status);

    let progressHtml = `
      <div style="margin-bottom:2rem;">
        <p style="font-size:1rem; color:var(--text-muted); margin-bottom:0.3rem;">Order: #${order._id}</p>
        <h2 style="font-family:'Playfair Display', serif; font-size:1.8rem; margin-bottom:1.5rem;">Current Status: <span style="color:var(--accent-saffron);">${order.status}</span></h2>
        <p style="background:#fcfaf6; border-left:4px solid var(--accent-saffron); padding:0.8rem 1.2rem; border-radius:4px; font-weight:500;">
          Update: ${order.trackingStatus}
        </p>
      </div>

      <div style="display:flex; justify-content:space-between; position:relative; margin-bottom:3rem; margin-top:2.5rem; padding: 0 1rem;">
        <!-- Track line background -->
        <div style="position:absolute; top:20px; left:10%; right:10%; height:4px; background:#e4dfd8; z-index:1;"></div>
        <!-- Active track line -->
        <div style="position:absolute; top:20px; left:10%; width:${currentStepIndex * 26.6}%; height:4px; background:var(--accent-saffron); z-index:2; transition: width 0.5s ease;"></div>
        
        ${statusSteps.map((step, idx) => {
          const isActive = idx <= currentStepIndex;
          return `
            <div style="display:flex; flex-direction:column; align-items:center; z-index:3; width: 80px; text-align:center;">
              <div style="width:40px; height:40px; border-radius:50%; background:${isActive ? 'var(--accent-saffron)' : '#e4dfd8'}; border:4px solid #fff; box-shadow:0 2px 10px rgba(0,0,0,0.1); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:1rem; transition: background 0.5s ease;">
                ${isActive ? '✓' : idx + 1}
              </div>
              <span style="font-size:0.85rem; font-weight:700; margin-top:0.6rem; color:${isActive ? 'var(--text-dark)' : 'var(--text-muted)'}">${step}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div style="background:#fff; border:1px solid var(--glass-border); border-radius:var(--radius-sm); padding:1.5rem;">
        <h4 style="margin-bottom:0.8rem; font-weight:700;">Delivery Details</h4>
        <p style="font-size:0.95rem; margin-bottom:0.4rem; color:var(--text-muted);">Courier: <strong>Badam Bliss Express Fleet</strong></p>
        <p style="font-size:0.95rem; margin-bottom:0.4rem; color:var(--text-muted);">Destination: <strong>${order.shippingAddress.street}, ${order.shippingAddress.city}</strong></p>
        <p style="font-size:0.95rem; color:var(--text-muted);">Payment: <strong>${order.paymentMethod} (${order.paymentStatus})</strong></p>
      </div>
    `;

    container.innerHTML = progressHtml;

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error rendering tracker: ${error.message}</p>`;
  }
}
