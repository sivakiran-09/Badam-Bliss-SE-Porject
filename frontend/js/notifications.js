/**
 * Badam Bliss – User Inbox & Notifications Settings JavaScript
 */

/**
 * Load user notification preferences from profile
 */
async function loadNotificationSettings() {
  const osInput = document.getElementById('opt-order-status');
  const opInput = document.getElementById('opt-promotions');
  const orInput = document.getElementById('opt-returns');

  if (!osInput) return;

  try {
    const res = await apiFetch('/auth/profile');
    if (res.success && res.user.notificationSettings) {
      const settings = res.user.notificationSettings;
      osInput.checked = settings.orderStatus !== false;
      opInput.checked = settings.promotions !== false;
      orInput.checked = settings.returns !== false;
    }
  } catch (err) {
    console.warn("Failed to load settings:", err.message);
  }
}

/**
 * Save updated preferences
 */
async function saveNotificationSettings(alertId) {
  const os = document.getElementById('opt-order-status').checked;
  const op = document.getElementById('opt-promotions').checked;
  const orReturns = document.getElementById('opt-returns').checked;

  try {
    const res = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({
        notificationSettings: { orderStatus: os, promotions: op, returns: orReturns }
      })
    });

    if (res.success) {
      showAlert(alertId, 'Preferences saved successfully!', 'success');
    }
  } catch (err) {
    showAlert(alertId, err.message, 'error');
  }
}

/**
 * Generate notifications feed by analyzing order status logs
 */
async function loadNotificationsFeed(feedContainerId) {
  const container = document.getElementById(feedContainerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Loading notification feed...';

  try {
    const [ordersRes, returnsRes] = await Promise.all([
      apiFetch('/orders'),
      apiFetch('/returns')
    ]);

    const notifications = [];

    // Analyze Order log
    if (ordersRes.success) {
      ordersRes.orders.forEach(order => {
        notifications.push({
          title: `Order #${order._id.substr(-6).toUpperCase()} Status Alert`,
          message: `Your badam milk is currently: ${order.status}. Dispatch notes: "${order.trackingStatus}"`,
          date: new Date(order.createdAt),
          type: 'order'
        });
      });
    }

    // Analyze Return log
    if (returnsRes.success) {
      returnsRes.returns.forEach(ret => {
        notifications.push({
          title: `Bottle Return request: ${ret.status}`,
          message: `The return request for ${ret.bottlesReturned} glass bottles was ${ret.status}. Credit points change: +${ret.creditPointsEarned} points.`,
          date: new Date(ret.createdAt),
          type: 'return'
        });
      });
    }

    // Sort by newest
    notifications.sort((a, b) => b.date - a.date);

    if (notifications.length === 0) {
      container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:2rem;">Your notification inbox is clean. No recent updates.</p>';
      return;
    }

    container.innerHTML = notifications.map(notif => `
      <div style="background:#fff; border:1px solid var(--glass-border); padding:1.2rem; border-radius:var(--radius-sm); margin-bottom:1rem; box-shadow:var(--glass-shadow);">
        <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem;">
          <h4 style="font-weight:700; color:var(--text-dark);">${notif.title}</h4>
          <span style="font-size:0.75rem; color:var(--text-muted);">${notif.date.toLocaleDateString()} ${notif.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
        <p style="font-size:0.95rem; color:var(--text-muted); margin:0;">${notif.message}</p>
      </div>
    `).join('');

  } catch (err) {
    container.innerHTML = `<p style="color:var(--error-rose);">Failed to compile notifications: ${err.message}</p>`;
  }
}
