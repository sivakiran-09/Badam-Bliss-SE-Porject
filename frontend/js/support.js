/**
 * Badam Bliss – Customer Support Chat Simulator
 */

let activeChatUserId = '';

/**
 * Fetch and render support chat logs
 */
async function loadSupportChatLogs(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    if (!state.user) {
      container.innerHTML = '<p style="text-align:center; color:var(--text-muted);">Please <a href="login.html">log in</a> to access support chat.</p>';
      return;
    }

    const endpoint = state.user.role === 'admin' && activeChatUserId 
      ? `/support?userId=${activeChatUserId}` 
      : '/support';

    const res = await apiFetch(endpoint);
    if (res.success) {
      if (res.messages.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; color:var(--text-muted); padding:2rem;">
            Hello! How can we help you today? Ask us about order delivery timelines, bottle returns, or reward points redemption.
          </div>
        `;
        return;
      }

      container.innerHTML = res.messages.map(msg => {
        const isSelf = msg.sender === state.user.role;
        return `
          <div style="display:flex; justify-content:${isSelf ? 'flex-end' : 'flex-start'}; margin-bottom:1rem;">
            <div style="
              max-width: 70%;
              padding: 0.8rem 1.2rem;
              border-radius: var(--radius-sm);
              background: ${isSelf ? 'linear-gradient(135deg, var(--primary-gold), var(--primary-dark-gold))' : '#ffffff'};
              color: ${isSelf ? '#ffffff' : 'var(--text-dark)'};
              border: ${isSelf ? 'none' : '1px solid var(--glass-border)'};
              box-shadow: 0 2px 10px rgba(0,0,0,0.02);
            ">
              <p style="font-size:0.95rem; margin:0;">${msg.message}</p>
              <span style="font-size:0.7rem; color:${isSelf ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)'}; display:block; text-align:right; margin-top:0.3rem;">
                ${new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        `;
      }).join('');

      // Auto scroll to bottom
      container.scrollTop = container.scrollHeight;
    }
  } catch (error) {
    console.error("Failed to load chat history:", error.message);
  }
}

/**
 * Send chat message
 */
async function postSupportMessage(messageText, chatContainerId, inputId) {
  if (!messageText.trim()) return;

  try {
    if (!state.user) {
      alert('Please log in to use support chat.');
      window.location.href = 'login.html';
      return;
    }

    const payload = { message: messageText };
    if (state.user.role === 'admin') {
      if (!activeChatUserId) {
        alert('Please select a customer from the side list to chat.');
        return;
      }
      payload.targetUserId = activeChatUserId;
    }

    const res = await apiFetch('/support', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (res.success) {
      document.getElementById(inputId).value = '';
      loadSupportChatLogs(chatContainerId);
      
      // Auto-reload chat after 1.5 seconds to capture simulated agent replies
      if (state.user && state.user.role === 'customer') {
        setTimeout(() => {
          loadSupportChatLogs(chatContainerId);
        }, 1500);
      }
    }
  } catch (error) {
    console.error("Message send failed:", error.message);
  }
}

/**
 * Admin Panel: Populate customer chat sessions list
 */
async function loadAdminSupportSidebar(listId) {
  const container = document.getElementById(listId);
  if (!container) return;

  try {
    // Admin pulls all chat entries to find distinct user IDs
    const res = await apiFetch('/support');
    if (res.success && res.messages) {
      // Find unique active customers
      const userMap = {};
      res.messages.forEach(msg => {
        userMap[msg.userId] = true;
      });

      const uniqueUserIds = Object.keys(userMap);
      if (uniqueUserIds.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:1rem; font-size:0.85rem;">No active customer support tickets.</p>';
        return;
      }

      container.innerHTML = uniqueUserIds.map(uid => `
        <button onclick="selectAdminSupportTarget('${uid}')" class="sidebar-link ${activeChatUserId === uid ? 'active' : ''}" style="width:100%; border:none; text-align:left; font-size:0.85rem; padding:0.8rem;">
          Customer ID: #${uid.substr(-6).toUpperCase()}
        </button>
      `).join('');
    }
  } catch (error) {
    console.error("Error loading chat list:", error.message);
  }
}

function selectAdminSupportTarget(userId) {
  activeChatUserId = userId;
  loadAdminSupportSidebar('admin-chats-list');
  loadSupportChatLogs('chat-bubbles-container');
}
