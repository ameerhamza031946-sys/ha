// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const itemForm = document.getElementById('item-form');
const titleInput = document.getElementById('title-input');
const descriptionInput = document.getElementById('description-input');
const itemsContainer = document.getElementById('items-container');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const retryButton = document.getElementById('retry-button');
const itemCount = document.getElementById('item-count');

// State
let items = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    fetchItems();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    itemForm.addEventListener('submit', handleFormSubmit);
    retryButton.addEventListener('click', fetchItems);
}

// Fetch all items from backend
async function fetchItems() {
    try {
        showLoading();
        hideError();

        const response = await fetch(`${API_BASE_URL}/items`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        items = await response.json();
        renderItems();
        updateItemCount();

    } catch (error) {
        console.error('Error fetching items:', error);
        showError();
    } finally {
        hideLoading();
    }
}

// Add new item
async function addItem(title, description) {
    try {
        const response = await fetch(`${API_BASE_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const newItem = await response.json();
        items.push(newItem);
        renderItems();
        updateItemCount();

        // Show success feedback
        showNotification('Task added successfully!', 'success');

    } catch (error) {
        console.error('Error adding item:', error);
        showNotification('Failed to add task. Please try again.', 'error');
    }
}

// Delete item
async function deleteItem(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        items = items.filter(item => item.id !== id);
        renderItems();
        updateItemCount();

        showNotification('Task deleted successfully!', 'success');

    } catch (error) {
        console.error('Error deleting item:', error);
        showNotification('Failed to delete task. Please try again.', 'error');
    }
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title) {
        showNotification('Please enter a task title', 'error');
        return;
    }

    addItem(title, description);

    // Clear form
    titleInput.value = '';
    descriptionInput.value = '';
    titleInput.focus();
}

// Render all items
function renderItems() {
    if (items.length === 0) {
        itemsContainer.innerHTML = `
            <div class="glass-card" style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📝</div>
                <h3 style="margin-bottom: 0.5rem;">No tasks yet</h3>
                <p style="color: var(--text-secondary);">Add your first task using the form above</p>
            </div>
        `;
        return;
    }

    itemsContainer.innerHTML = items.map(item => createItemCard(item)).join('');

    // Add delete button event listeners
    document.querySelectorAll('.btn-delete').forEach(button => {
        button.addEventListener('click', () => {
            const id = parseInt(button.dataset.id);
            deleteItem(id);
        });
    });
}

// Create item card HTML
function createItemCard(item) {
    const date = new Date(item.created);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return `
        <div class="item-card">
            <div class="item-header">
                <h3 class="item-title">${escapeHtml(item.title)}</h3>
            </div>
            ${item.description ? `<p class="item-description">${escapeHtml(item.description)}</p>` : ''}
            <div class="item-footer">
                <span class="item-date">Created: ${formattedDate}</span>
                <button class="btn-delete" data-id="${item.id}">Delete</button>
            </div>
        </div>
    `;
}

// Update item count
function updateItemCount() {
    const count = items.length;
    itemCount.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
}

// Show loading state
function showLoading() {
    loadingState.classList.remove('hidden');
    itemsContainer.innerHTML = '';
}

// Hide loading state
function hideLoading() {
    loadingState.classList.add('hidden');
}

// Show error state
function showError() {
    errorState.classList.remove('hidden');
    itemsContainer.innerHTML = '';
}

// Hide error state
function hideError() {
    errorState.classList.add('hidden');
}

// Show notification (simple implementation)
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        backdrop-filter: blur(16px);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
