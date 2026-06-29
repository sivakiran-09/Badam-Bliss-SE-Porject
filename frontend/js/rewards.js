/**
 * Badam Bliss – Loyalty Rewards JavaScript
 */

/**
 * Load Reward points and transactions ledger
 */
async function loadRewardsLedger(balanceElId, ledgerContainerId) {
  const balanceEl = document.getElementById(balanceElId);
  const container = document.getElementById(ledgerContainerId);

  if (!balanceEl || !container) return;

  try {
    const res = await apiFetch('/rewards');
    if (res.success) {
      balanceEl.textContent = `${res.rewardPoints} points`;

      if (res.ledger.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:1rem;">Your reward ledger is empty. Earn points by placing orders or returning glass bottles!</p>';
        return;
      }

      container.innerHTML = `
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Points Change</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              ${res.ledger.map(log => {
                const isEarned = log.pointsChanged > 0;
                return `
                  <tr>
                    <td>${new Date(log.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span class="status-badge ${isEarned ? 'status-delivered' : 'status-rejected'}">
                        ${log.type}
                      </span>
                    </td>
                    <td style="font-weight:700; color:${isEarned ? 'var(--cardamom-green)' : 'var(--error-rose)'};">
                      ${isEarned ? '+' : ''}${log.pointsChanged} pts
                    </td>
                    <td>${log.description}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  } catch (error) {
    container.innerHTML = `<p style="color:var(--error-rose);">Error loading rewards data: ${error.message}</p>`;
  }
}

/**
 * Redeem reward points for voucher coupons
 */
async function redeemPointsForVoucher(pointsVal, alertId) {
  const points = parseInt(pointsVal);
  if (isNaN(points) || points <= 0) {
    showAlert(alertId, 'Please enter a valid points amount.', 'error');
    return;
  }

  try {
    const res = await apiFetch('/rewards/redeem', {
      method: 'POST',
      body: JSON.stringify({ points })
    });

    if (res.success) {
      showAlert(alertId, `Successfully redeemed ${points} points! You have received ₹${res.voucherValue} store credit voucher. Code: MOCK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, 'success');
      loadRewardsLedger('rewards-balance-heading', 'rewards-ledger-container');
      
      // Update global user info local storage
      state.user.rewardPoints = res.rewardPoints;
      localStorage.setItem('user', JSON.stringify(state.user));
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
  }
}
