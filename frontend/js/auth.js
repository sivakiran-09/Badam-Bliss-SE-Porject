/**
 * Badam Bliss – Auth Operations
 */

/**
 * Handle Login Form Submission
 */
async function handleLogin(email, password, alertId) {
  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data.success) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      state.token = data.token;
      state.user = data.user;

      // Sync the cart upon login
      await syncCart();

      // Redirect depending on user role
      if (data.user.role === 'admin') {
        window.location.href = 'adminDashboard.html';
      } else {
        window.location.href = 'dashboard.html';
      }
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
  }
}

/**
 * Handle Registration Form Submission
 */
async function handleRegister(name, email, password, alertId) {
  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });

    if (data.success) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      state.token = data.token;
      state.user = data.user;

      // Sync empty cart
      await syncCart();
      
      window.location.href = 'dashboard.html';
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
  }
}

/**
 * Update Customer Profile (name/password)
 */
async function updateProfile(profileData, alertId) {
  try {
    const data = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });

    if (data.success) {
      localStorage.setItem('user', JSON.stringify(data.user));
      state.user = data.user;
      showAlert(alertId, 'Profile updated successfully!', 'success');
      return data.user;
    }
  } catch (error) {
    showAlert(alertId, error.message, 'error');
  }
}

/**
 * Page Auth Guards - Redirect to login if user is not authenticated
 */
function guardRoute(requiredRole = 'customer') {
  if (!state.token || !state.user) {
    window.location.href = 'login.html';
    return false;
  }

  if (requiredRole === 'admin' && state.user.role !== 'admin') {
    window.location.href = 'dashboard.html';
    return false;
  }

  return true;
}
