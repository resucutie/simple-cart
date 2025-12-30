import { getItems, addItem, updateItem, deleteItem, getCategories, addItemToCategory } from './api.js';

let currentState = 'categories'; // 'categories', 'items', 'custom'
let selectedCategory = null;
let categories = [];

const modal = document.getElementById('addModal');
const modalBody = document.getElementById('modalBody');
const addBtn = document.getElementById('addBtn');
const itemsList = document.getElementById('itemsList');
const closeBtn = document.querySelector('.close');

// Event listeners
addBtn.addEventListener('click', () => {
    openModal();
    showCategories();
});

closeBtn.addEventListener('click', () => {
    closeModal();
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Modal functions
function openModal() {
    modal.style.display = 'block';
    currentState = 'categories';
    selectedCategory = null;
}

function closeModal() {
    modal.style.display = 'none';
    currentState = 'categories';
    selectedCategory = null;
}

// Show categories list
async function showCategories() {
    try {
        categories = await getCategories();
        
        modalBody.innerHTML = `
            <div class="modal-header">
                <h2 class="modal-title">Select Category</h2>
            </div>
            <div class="category-list">
                ${categories.map(cat => `
                    <button 
                        class="category-btn" 
                        data-category-id="${cat.id}"
                        style="background-color: ${cat.color || '#ecf0f1'}; border-color: ${cat.color || '#bdc3c7'}; color: white;"
                    >
                        <span class="category-icon mdi ${cat.icon || 'mdi-package-variant'}" aria-hidden="true"></span>
                        <span class="category-name">${cat.name}</span>
                    </button>
                `).join('')}
            </div>
            ${/*`<button class="category-btn" id="customItemBtn">
                <span class="category-icon mdi mdi-plus-circle" aria-hidden="true"></span>
                <span class="category-name">Add Custom Item</span>
            </button>`*/""}
        `;
        
        // Add event listeners to category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (btn.id === 'customItemBtn') {
                    // Clear selected category when adding custom item from main screen
                    selectedCategory = null;
                    showCustomItemForm();
                } else {
                    const categoryId = btn.dataset.categoryId;
                    showCategoryItems(categoryId);
                }
            });
        });
    } catch (error) {
        modalBody.innerHTML = `
            <h2 class="modal-title">Error</h2>
            <p>Failed to load categories: ${error.message}</p>
        `;
    }
}

// Show items for a category
function showCategoryItems(categoryId) {
    const category = categories.find(cat => cat.id === categoryId);
    if (!category) return;
    
    selectedCategory = category;
    currentState = 'items';
    
    const categoryColor = category.color || '#3498db';
    const categoryIcon = category.icon || 'mdi-package-variant';
    
    modalBody.innerHTML = `
        <div class="modal-header">
            <button class="back-btn-header" id="backToCategories">
                <span class="mdi mdi-arrow-left" aria-hidden="true"></span>
            </button>
            <h2 class="modal-title" style="color: ${categoryColor};">
                <span class="mdi ${categoryIcon}" style="font-size: 1.5em; margin-right: 10px; vertical-align: middle;" aria-hidden="true"></span>
                ${category.name}
            </h2>
        </div>
        <div style="margin: 15px 0;">
            <div style="position: relative;">
                <span class="mdi mdi-magnify" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #7f8c8d; font-size: 1.2rem;"></span>
                <input 
                    type="text" 
                    id="categoryItemSearch" 
                    class="category-search-input" 
                    placeholder="Search items..."
                    autocomplete="off"
                />
            </div>
        </div>
        <div class="item-list" id="categoryItemList" style="--category-color: ${categoryColor};">
            ${category.items.map(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                const itemQuantity = typeof item === 'string' ? 1 : (item.quantity || 1);
                return `
                <button 
                    class="item-btn" 
                    data-item-name="${itemName}"
                    data-item-quantity="${itemQuantity}"
                >
                    ${itemName} ${itemQuantity > 1 ? `(${itemQuantity})` : ''}
                </button>
            `;
            }).join('')}
            <button 
                class="item-btn" 
                id="addCustomFromCategory"
            >
                <span class="mdi mdi-plus" style="font-size: 16px; margin-right: 8px;"></span> Add a new item to this category
            </button>
        </div>
    `;
    
    // Back button
    document.getElementById('backToCategories').addEventListener('click', () => {
        showCategories();
    });
    
    // Search functionality
    const searchInput = document.getElementById('categoryItemSearch');
    const itemList = document.getElementById('categoryItemList');
    const allItemButtons = Array.from(itemList.querySelectorAll('.item-btn'));
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            
            allItemButtons.forEach(btn => {
                // Always show the "Add new item" button
                if (btn.id === 'addCustomFromCategory') {
                    btn.style.display = '';
                    return;
                }
                
                const itemName = btn.dataset.itemName.toLowerCase();
                if (searchTerm === '' || itemName.includes(searchTerm)) {
                    btn.style.display = '';
                } else {
                    btn.style.display = 'none';
                }
            });
        });
    }
    
    // Item buttons
    allItemButtons.forEach(btn => {
       btn.addEventListener('click', async (e) => {
           if (btn.id === 'addCustomFromCategory') {
               showCustomItemForm();
           } else {
               const itemName = btn.dataset.itemName;
               const itemQuantity = parseInt(btn.dataset.itemQuantity || '1', 10) || 1;
               await handleAddItem(itemName, false, null, itemQuantity);
           }
       });
    });
}

// Show custom item form
function showCustomItemForm() {
    currentState = 'custom';
    
    // Category selector - only shown when checkbox is checked
    const categorySelector = `
        <div id="categorySelectorContainer" style="display: none; margin-top: 10px;">
            <label for="categorySelect" style="display: block; margin-bottom: 10px; font-weight: bold;">
                Select category:
            </label>
            <select id="categorySelect" class="custom-item-input">
                <option value="">-- Select a category --</option>
                ${categories.map(cat => `
                    <option value="${cat.id}" ${selectedCategory && selectedCategory.id === cat.id ? 'selected' : ''}>${cat.name}</option>
                `).join('')}
            </select>
        </div>
    `;
    
    modalBody.innerHTML = `
        <div class="modal-header">
            <button class="back-btn-header" id="${selectedCategory ? 'backToItems' : 'backToCategories'}">
                <span class="mdi mdi-arrow-left" aria-hidden="true"></span>
            </button>
            <h2 class="modal-title">Write a new item</h2>
        </div>
        <form class="custom-item-form" id="customItemForm">
            <input 
                type="text" 
                class="custom-item-input" 
                id="customItemName" 
                placeholder="Enter item name"
                required
                autofocus
            />
            <div style="display: flex; gap: 10px; align-items: center;">
                <label for="itemQuantity" style="font-weight: bold; white-space: nowrap;">Quantity:</label>
                <input 
                    type="number" 
                    class="custom-item-input" 
                    id="itemQuantity" 
                    placeholder="1"
                    min="1"
                    value="1"
                    style="width: 80px;"
                    required
                />
            </div>
            <label class="custom-item-checkbox">
                <input type="checkbox" id="saveToCategory" ${selectedCategory ? 'checked' : ''} />
                <span>Save to a category for future use</span>
            </label>
            ${categorySelector}
            <button type="submit" class="custom-item-submit">Add to Cart</button>
        </form>
    `;
    
    // Back button
    const backBtn = document.getElementById(selectedCategory ? 'backToItems' : 'backToCategories');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (selectedCategory) {
                showCategoryItems(selectedCategory.id);
            } else {
                showCategories();
            }
        });
    }
    
    // Form submission
    const form = document.getElementById('customItemForm');
    const saveToCategoryCheckbox = document.getElementById('saveToCategory');
    const categorySelect = document.getElementById('categorySelect');
    const categorySelectorContainer = document.getElementById('categorySelectorContainer');
    
    // Show/hide category selector based on checkbox state
    if (categorySelectorContainer && saveToCategoryCheckbox) {
        // If coming from a category, show the selector and pre-select the category
        if (selectedCategory && saveToCategoryCheckbox.checked) {
            categorySelectorContainer.style.display = 'block';
            if (categorySelect) {
                categorySelect.value = selectedCategory.id;
            }
        }
        
        saveToCategoryCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                // Show dropdown when checkbox is checked
                categorySelectorContainer.style.display = 'block';
                if (categorySelect) {
                    // If we have a selected category, pre-select it
                    if (selectedCategory) {
                        categorySelect.value = selectedCategory.id;
                    }
                }
            } else {
                // Hide dropdown when checkbox is unchecked
                categorySelectorContainer.style.display = 'none';
                if (categorySelect) {
                    categorySelect.value = '';
                }
            }
        });
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const itemName = document.getElementById('customItemName').value.trim();
        const quantityInput = document.getElementById('itemQuantity');
        const quantity = quantityInput ? parseInt(quantityInput.value, 10) || 1 : 1;
        const saveToCategory = saveToCategoryCheckbox?.checked || false;
        const selectedCategoryId = selectedCategory ? selectedCategory.id : (categorySelect?.value || null);

        if (!itemName) return;
        
        if (quantity < 1) {
            alert('Quantity must be at least 1.');
            if (quantityInput) {
                quantityInput.focus();
            }
            return;
        }
        
        // If saving to category but no category selected, show error
        if (saveToCategory && !selectedCategoryId) {
            alert('Please select a category to save the item to.');
            if (categorySelect && categorySelectorContainer) {
                // Show the selector if it was hidden
                categorySelectorContainer.style.display = 'block';
                categorySelect.focus();
                categorySelect.style.borderColor = '#e74c3c';
            }
            return;
        }
        
        await handleAddItem(itemName, saveToCategory, selectedCategoryId, quantity);
    });
}

// Handle adding item to cart
async function handleAddItem(itemName, saveToCategory = false, categoryId = null, quantity = 1) {
    try {
        // Add item to cart
        await addItem(itemName, quantity);
        
        // If save to category is checked, save it to the category
        if (saveToCategory) {
            const targetCategoryId = categoryId || selectedCategory?.id;
            if (targetCategoryId) {
                try {
                    await addItemToCategory(targetCategoryId, itemName, quantity);
                    // Reload categories to reflect the new item
                    categories = await getCategories();
                } catch (error) {
                    console.warn('Failed to save item to category:', error);
                    // Continue anyway - item is already in cart
                }
            }
        }
        
        closeModal();
        await loadItems();
    } catch (error) {
        alert(`Failed to add item: ${error.message}`);
    }
}

// Load and display items
async function loadItems() {
    try {
        const items = await getItems();
        
        if (items.length === 0) {
            itemsList.innerHTML = '<div class="empty-state">Your cart is empty. Click "Add Item" to get started!</div>';
            return;
        }
        
        itemsList.innerHTML = items.map(item => `
            <div class="item ${item.completed ? 'completed' : ''}" data-item-id="${item.id}">
                <input 
                    type="checkbox" 
                    class="item-checkbox" 
                    ${item.completed ? 'checked' : ''}
                    data-item-id="${item.id}"
                />
                <span class="item-name">${escapeHtml(item.name)}</span>
                <span class="item-quantity">x${item.quantity || 1}</span>
                <button class="item-delete" data-item-id="${item.id}"><span class="mdi mdi-trash-can"></span></button>
            </div>
        `).join('');
        
        // Add event listeners
        document.querySelectorAll('.item-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', async (e) => {
                const itemId = parseInt(e.target.dataset.itemId);
                const completed = e.target.checked;
                try {
                    await updateItem(itemId, { completed });
                    await loadItems();
                } catch (error) {
                    alert(`Failed to update item: ${error.message}`);
                    e.target.checked = !completed; // Revert checkbox
                }
            });
        });
        
        document.querySelectorAll('.item-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const itemId = parseInt(e.target.dataset.itemId);
                if (confirm('Are you sure you want to delete this item?')) {
                    try {
                        await deleteItem(itemId);
                        await loadItems();
                    } catch (error) {
                        alert(`Failed to delete item: ${error.message}`);
                    }
                }
            });
        });
    } catch (error) {
        itemsList.innerHTML = `<div class="empty-state">Error loading items: ${error.message}</div>`;
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app
loadItems();

