/**
 * Badam Bliss – Administrative Dashboards JavaScript
 */

/**
 * Load general admin metrics & analytics summary
 */
async function loadAdminAnalytics() {
  const container = document.getElementById('admin-analytics-metrics');
  if (!container) return;

  try {
    const res = await apiFetch('/admin/analytics');
    if (res.success && res.metrics) {
      const m = res.metrics;
      container.innerHTML = `
        <div class="metric-card">
          <span class="metric-label">Total Revenue</span>
          <span class="metric-value">₹${m.totalRevenue}</span>
          <span class="metric-change">↑ 14% this month</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Orders Completed</span>
          <span class="metric-value">${m.totalOrders}</span>
          <span class="metric-change">From ${m.totalUsers} registered users</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Pending Orders</span>
          <span class="metric-value" style="color:var(--accent-saffron);">${m.pendingOrders}</span>
          <span class="metric-change">Needs packaging</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Pending Bottle Returns</span>
          <span class="metric-value" style="color:var(--accent-saffron);">${m.pendingReturns}</span>
          <span class="metric-change">Waiting for validation</span>
        </div>
      `;

      // Render chart mock visualization
      const chartEl = document.getElementById('analytics-chart-mock');
      if (chartEl && res.categoryStats) {
        let chartHtml = '<h4 style="margin-bottom:1rem;">Sales by Category</h4><div style="display:flex; flex-direction:column; gap:0.8rem;">';
        for (const cat in res.categoryStats) {
          const val = res.categoryStats[cat];
          const pct = Math.min(100, Math.max(15, (val / (m.totalRevenue || 1)) * 100));
          chartHtml += `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:0.2rem;">
                <span>${cat}</span>
                <strong>₹${val}</strong>
              </div>
              <div style="width:100%; height:8px; background:#e4dfd8; border-radius:4px; overflow:hidden;">
                <div style="width:${pct}%; height:100%; background:var(--primary-gold); border-radius:4px;"></div>
              </div>
            </div>
          `;
        }
        chartHtml += '</div>';
        chartEl.innerHTML = chartHtml;
      }
    }
  } catch (error) {
    console.error("Failed to load admin metrics:", error.message);
  }
}

/**
 * Load admin order manager table
 */
async function loadAdminOrdersTable(tableBodyId) {
  const tbody = document.getElementById(tableBodyId);
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7"><div class="loader-spinner"></div> Loading orders...</td></tr>';

  try {
    const res = await apiFetch('/admin/orders');
    if (!res.success || res.orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No client orders placed yet.</td></tr>';
      return;
    }

    tbody.innerHTML = res.orders.map(order => `
      <tr>
        <td>#${order._id}</td>
        <td>${order.userId ? order.userId.name : 'Guest'}</td>
        <td>${new Date(order.createdAt).toLocaleDateString()}</td>
        <td>₹${order.total}</td>
        <td>
          <span class="status-badge status-${order.status.toLowerCase().replace(/\s+/g, '')}">${order.status}</span>
        </td>
        <td>
          <select onchange="updateOrderStatusAdmin('${order._id}', this.value)" style="padding:0.3rem 0.5rem; border-radius:4px; border:1px solid var(--glass-border);">
            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
            <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
            <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td>
          <input type="text" value="${order.trackingStatus}" placeholder="Update tracker text..." 
            onblur="updateOrderTrackingText('${order._id}', this.value)" 
            style="padding:0.3rem; border-radius:4px; border:1px solid var(--glass-border); font-size:0.85rem; width:100%;">
        </td>
      </tr>
    `).join('');

  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:var(--error-rose);">Error: ${error.message}</td></tr>`;
  }
}

/**
 * PUT update order status
 */
async function updateOrderStatusAdmin(orderId, status) {
  try {
    await apiFetch(`/admin/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    loadAdminAnalytics();
  } catch (error) {
    alert(`Failed to update status: ${error.message}`);
  }
}

/**
 * PUT update order tracking text
 */
async function updateOrderTrackingText(orderId, trackingStatus) {
  try {
    await apiFetch(`/admin/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ trackingStatus })
    });
  } catch (error) {
    alert(`Failed to update tracking description: ${error.message}`);
  }
}

/**
 * Load admin returns manager table
 */
async function loadAdminReturnsTable(tableBodyId) {
  const tbody = document.getElementById(tableBodyId);
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6"><div class="loader-spinner"></div> Loading return requests...</td></tr>';

  try {
    const res = await apiFetch('/admin/returns');
    if (!res.success || res.returns.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No pending return requests.</td></tr>';
      return;
    }

    tbody.innerHTML = res.returns.map(r => `
      <tr>
        <td>#${r._id}</td>
        <td>${r.userId ? r.userId.name : 'Unknown User'}</td>
        <td>${r.bottlesReturned} glass bottles</td>
        <td style="color:var(--cardamom-green); font-weight:700;">+${r.creditPointsEarned} pts</td>
        <td>
          <span class="status-badge status-${r.status.toLowerCase()}">${r.status}</span>
        </td>
        <td>
          ${r.status === 'Pending' ? `
            <div class="action-btn-group">
              <button onclick="processReturnRequest('${r._id}', 'Approved')" class="action-btn" style="color:var(--cardamom-green);">Approve</button>
              <button onclick="processReturnRequest('${r._id}', 'Rejected')" class="action-btn action-btn-danger">Reject</button>
            </div>
          ` : 'Processed'}
        </td>
      </tr>
    `).join('');

  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--error-rose);">Error: ${error.message}</td></tr>`;
  }
}

/**
 * PUT Approve/Reject Return Request
 */
async function processReturnRequest(returnId, status) {
  try {
    await apiFetch(`/admin/returns/${returnId}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    loadAdminAnalytics();
    loadAdminReturnsTable('admin-returns-table-body');
  } catch (error) {
    alert(`Error updating return request: ${error.message}`);
  }
}

/**
 * Load admin products table (CRUD View)
 */
async function loadAdminProductsTable(tableBodyId) {
  const tbody = document.getElementById(tableBodyId);
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6"><div class="loader-spinner"></div> Loading products...</td></tr>';

  try {
    const res = await apiFetch('/products');
    if (!res.success || res.products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No products in database. Seeding recommended.</td></tr>';
      return;
    }

    tbody.innerHTML = res.products.map(p => `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
        <td><strong>${p.name}</strong></td>
        <td>₹${p.price}</td>
        <td>${p.category}</td>
        <td>
          <span style="font-weight:bold; color: ${p.stock < 15 ? 'var(--error-rose)' : 'var(--cardamom-green)'}">
            ${p.stock} bottles
          </span>
          ${p.stock < 15 ? '<span class="stock-alert">Low Stock!</span>' : ''}
        </td>
        <td>
          <div class="action-btn-group">
            <button onclick="editProductModal('${p._id}', '${p.name}', ${p.price}, ${p.stock})" class="action-btn">Edit Stock</button>
            <button onclick="deleteProductAdmin('${p._id}')" class="action-btn action-btn-danger">Deactivate</button>
          </div>
        </td>
      </tr>
    `).join('');

  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--error-rose);">Error: ${error.message}</td></tr>`;
  }
}

/**
 * DELETE deactivates product
 */
async function deleteProductAdmin(productId) {
  if (!confirm('Are you sure you want to deactivate this product flavor?')) return;
  try {
    await apiFetch(`/products/${productId}`, {
      method: 'DELETE'
    });
    loadAdminProductsTable('admin-products-table-body');
  } catch (error) {
    alert(error.message);
  }
}

/**
 * Create a new product flavor
 */
async function createProductAdmin(productData, alertId) {
  try {
    const res = await apiFetch('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });

    if (res.success) {
      showAlert(alertId, 'New product flavor successfully launched!', 'success');
      loadAdminProductsTable('admin-products-table-body');
      return true;
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
    return false;
  }
}

/**
 * Quick inline edit of product stock
 */
async function editProductModal(id, name, price, stock) {
  const newStock = prompt(`Update stock level for ${name}:`, stock);
  if (newStock === null) return;
  
  const parsed = parseInt(newStock);
  if (isNaN(parsed) || parsed < 0) {
    alert('Please enter a valid stock integer.');
    return;
  }

  try {
    await apiFetch(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ stock: parsed })
    });
    loadAdminProductsTable('admin-products-table-body');
  } catch (error) {
    alert(error.message);
  }
}

/**
 * Load admin stock details in adminInventory.html
 */
async function loadAdminInventory(tableBodyId) {
  const tbody = document.getElementById(tableBodyId);
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5"><div class="loader-spinner"></div> Querying ingredients...</td></tr>';

  try {
    const res = await apiFetch('/admin/inventory');
    if (!res.success || res.inventory.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No inventory records. Seeding products generates records.</td></tr>';
      return;
    }

    tbody.innerHTML = res.inventory.map(item => {
      const prod = item.productId || { name: 'Unknown', category: 'N/A' };
      const lowStock = item.currentStock <= item.reorderLevel;

      return `
        <tr>
          <td><strong>${prod.name}</strong></td>
          <td>
            <span style="font-weight:700; color: ${lowStock ? 'var(--error-rose)' : 'var(--cardamom-green)'}">
              ${item.currentStock} bottles
            </span>
          </td>
          <td>${item.reorderLevel} bottles</td>
          <td>
            <div style="font-size:0.85rem; color:var(--text-muted);">
              ${item.rawMaterials.map(mat => `• ${mat.materialName}: ${mat.quantity.toFixed(1)} ${mat.unit}`).join('<br>')}
            </div>
          </td>
          <td>
            <button onclick="replenishInventoryStock('${item._id}', ${item.currentStock})" class="btn-primary" style="font-size:0.8rem; padding:0.4rem 0.8rem;">Refill Stock (+50)</button>
          </td>
        </tr>
      `;
    }).join('');

  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--error-rose);">Error: ${error.message}</td></tr>`;
  }
}

/**
 * Replenish inventory items (adding +50 stock level)
 */
async function replenishInventoryStock(inventoryId, currentStock) {
  try {
    const res = await apiFetch(`/admin/inventory/${inventoryId}`, {
      method: 'PUT',
      body: JSON.stringify({
        currentStock: currentStock + 50,
        // Scale ingredients proportionally
        rawMaterials: [
          { materialName: 'Eco Glass Bottles', quantity: currentStock + 50, unit: 'pcs' },
          { materialName: 'Raw Organic Almonds', quantity: (currentStock + 50) * 15, unit: 'grams' },
          { materialName: 'Fresh Cow Milk', quantity: (currentStock + 50) * 0.3, unit: 'litres' },
          { materialName: 'Raw Cane Sugar', quantity: (currentStock + 50) * 10, unit: 'grams' }
        ]
      })
    });

    if (res.success) {
      alert('Inventory replenished successfully! Stock levels updated.');
      loadAdminInventory('admin-inventory-table-body');
    }
  } catch (error) {
    alert(`Replenishment failed: ${error.message}`);
  }
}
