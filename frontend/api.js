// API base URL
// Default: '/api' (works with nginx proxy in docker)
// Override: Set window.API_URL before loading this script (e.g., 'http://localhost:3000/api' for local dev)
const API_BASE_URL = window.API_URL || '/api';

async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(error.error || `HTTP error! status: ${response.status}`);
        }
        
        if (response.status === 204) {
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

export async function getItems() {
    return apiRequest('/items');
}

export async function addItem(name, quantity = 1) {
    return apiRequest('/items', {
        method: 'POST',
        body: JSON.stringify({ name, quantity })
    });
}

export async function updateItem(id, updates) {
    return apiRequest(`/items/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
    });
}

export async function deleteItem(id) {
    return apiRequest(`/items/${id}`, {
        method: 'DELETE'
    });
}

export async function getCategories() {
    return apiRequest('/categories');
}

export async function addItemToCategory(categoryId, itemName, quantity = 1) {
    return apiRequest(`/categories/${categoryId}/items`, {
        method: 'POST',
        body: JSON.stringify({ item: itemName, quantity })
    });
}

