/**
 * Badam Bliss – Bottle Return requests JavaScript
 */

/**
 * Populate eligible orders select dropdown
 */
async function loadEligibleReturnOrders(selectId, historyContainerId) {
  const select = document.getElementById(selectId);
  const container = document.getElementById(historyContainerId);
  
  if (!select) return;

  try {
    const res = await apiFetch('/orders');
    if (res.success && res.orders.length > 0) {
      // Find orders that are delivered
      const delivered = res.orders.filter(order => order.status === 'Delivered');

      if (delivered.length === 0) {
        select.innerHTML = '<option value="">No delivered orders available for returns</option>';
      } else {
        select.innerHTML = '<option value="">Select an order reference...</option>' + 
          delivered.map(order => {
            const totalBottles = order.items ? order.items.reduce((sum, i) => sum + i.quantity, 0) : 0;
            return `<option value="${order._id}">Order #${order._id} (${totalBottles} bottles purchased)</option>`;
          }).join('');
      }
    } else {
      select.innerHTML = '<option value="">No past orders found</option>';
    }

    // Load past return requests list
    loadUserReturnsList(historyContainerId);

  } catch (error) {
    console.error("Error populating returns select:", error.message);
  }
}

/**
 * Submit Return Request to Backend
 */
async function submitBottleReturn(orderId, bottlesCount, alertId) {
  if (!orderId || !bottlesCount || bottlesCount <= 0) {
    showAlert(alertId, 'Please select a valid order and bottle quantity.', 'error');
    return;
  }

  try {
    const res = await apiFetch('/returns', {
      method: 'POST',
      body: JSON.stringify({ orderId, bottlesReturned: parseInt(bottlesCount) })
    });

    if (res.success) {
      showAlert(alertId, 'Bottle return request submitted successfully! Points will be credited once verified by admin.', 'success');
      loadEligibleReturnOrders('return-order-select', 'user-returns-history');
      document.getElementById('bottles-count').value = '';
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
  }
}

/**
 * Fetch and display user's past return requests
 */
async function loadUserReturnsList(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<div class="loader-spinner"></div> Loading return logs...';

  try {
    const res = await apiFetch('/returns');
    if (!res.success || res.returns.length === 0) {
      container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:1rem;">No bottle return requests found.</p>';
      return;
    }

    container.innerHTML = `
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Order ID</th>
              <th>Bottles Returned</th>
              <th>Points Reward</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${res.returns.map(r => `
              <tr>
                <td>${new Date(r.createdAt).toLocaleDateString()}</td>
                <td>#${r.orderId ? r.orderId._id : 'N/A'}</td>
                <td>${r.bottlesReturned} glass bottles</td>
                <td style="color:var(--cardamom-green); font-weight:700;">+${r.creditPointsEarned} pts</td>
                <td>
                  <span class="status-badge status-${r.status.toLowerCase()}">${r.status}</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading returns history: ${error.message}</p>`;
  }
}
