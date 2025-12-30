import * as fs from 'fs';
import * as path from 'path';

export interface CategoryItem {
  name: string;
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  items: CategoryItem[];
}

const DEFAULT_CONFIG_PATH = path.join(__dirname, 'categories.json');

export function loadCategories(configPath?: string): Category[] {
  const configFilePath = configPath || process.env.CATEGORIES_CONFIG_PATH || DEFAULT_CONFIG_PATH;
  
  try {
    const fileContent = fs.readFileSync(configFilePath, 'utf-8');
    const categories = JSON.parse(fileContent);
    
    if (!Array.isArray(categories)) {
      throw new Error('Categories config must be an array');
    }
    
    return categories;
  } catch (error) {
    console.error(`Error loading categories from ${configFilePath}:`, error);
    throw new Error(`Failed to load categories: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function addItemToCategory(categoryId: string, itemName: string, quantity: number = 1, configPath?: string): void {
  const configFilePath = configPath || process.env.CATEGORIES_CONFIG_PATH || DEFAULT_CONFIG_PATH;
  
  const categories = loadCategories(configFilePath);
  const category = categories.find(cat => cat.id === categoryId);
  
  if (!category) {
    throw new Error(`Category with id ${categoryId} not found`);
  }
  
  // Check if item already exists (by name)
  if (category.items.some(item => 
    (typeof item === 'string' ? item : item.name) === itemName
  )) {
    throw new Error(`Item "${itemName}" already exists in category "${category.name}"`);
  }
  
  // Add item with specified quantity
  category.items.push({ name: itemName, quantity: quantity || 1 });
  
  try {
    fs.writeFileSync(configFilePath, JSON.stringify(categories, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing categories to ${configFilePath}:`, error);
    throw new Error(`Failed to save category: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

