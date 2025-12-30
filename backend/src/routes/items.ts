import { Router, Request, Response } from 'express';
import { getItems, addItem, updateItem, deleteItem } from '../database/db';
import { loadCategories, addItemToCategory } from '../config/loader';
import { CreateItemRequest, UpdateItemRequest } from '../models/Item';

const router = Router();

// Get all cart items
router.get('/items', (req: Request, res: Response) => {
  try {
    const items = getItems();
    res.json(items);
  } catch (error) {
    console.error('Error getting items:', error);
    res.status(500).json({ error: 'Failed to get items' });
  }
});

// Add new item to cart
router.post('/items', (req: Request, res: Response) => {
  try {
    const { name, quantity }: CreateItemRequest = req.body;
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ error: 'Item name is required' });
    }
    
    const itemQuantity = quantity && quantity > 0 ? quantity : 1;
    const item = addItem(name.trim(), itemQuantity);
    res.status(201).json(item);
  } catch (error) {
    console.error('Error adding item:', error);
    res.status(500).json({ error: 'Failed to add item' });
  }
});

// Update item (mark as completed)
router.patch('/items/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }
    
    const updates: UpdateItemRequest = req.body;
    const item = updateItem(id, updates);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Delete item
router.delete('/items/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }
    
    const deleted = deleteItem(id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// Get all categories with their items
router.get('/categories', (req: Request, res: Response) => {
  try {
    const categories = loadCategories();
    res.json(categories);
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({ error: 'Failed to get categories' });
  }
});

// Add item to a category
router.post('/categories/:id/items', (req: Request, res: Response) => {
  try {
    const categoryId = req.params.id;
    const { item, quantity } = req.body;
    
    if (!item || typeof item !== 'string' || item.trim().length === 0) {
      return res.status(400).json({ error: 'Item name is required' });
    }
    
    const itemQuantity = quantity && quantity > 0 ? quantity : 1;
    addItemToCategory(categoryId, item.trim(), itemQuantity);
    res.status(201).json({ message: 'Item added to category' });
  } catch (error) {
    console.error('Error adding item to category:', error);
    
    if (error instanceof Error && error.message.includes('not found')) {
      return res.status(404).json({ error: error.message });
    }
    
    if (error instanceof Error && error.message.includes('already exists')) {
      return res.status(409).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Failed to add item to category' });
  }
});

export default router;

