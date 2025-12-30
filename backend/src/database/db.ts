import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import { Item } from '../models/Item';

const DEFAULT_DB_PATH = path.join(__dirname, '../../data/cart.db');
const DB_DIR = path.dirname(DEFAULT_DB_PATH);

let db: Database.Database | null = null;

function getDbPath(): string {
  return process.env.DB_PATH || DEFAULT_DB_PATH;
}

function ensureDbDirectory(): void {
  const dbPath = getDbPath();
  const dbDir = path.dirname(dbPath);
  
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
}

export function initDatabase(): Database.Database {
  if (db) {
    return db;
  }
  
  ensureDbDirectory();
  const dbPath = getDbPath();
  
  db = new Database(dbPath);
  
  // Create items table if it doesn't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      completed INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    )
  `);
  
  // Migration: Add quantity column if it doesn't exist (for existing databases)
  try {
    const tableInfo = db.prepare("PRAGMA table_info(items)").all() as any[];
    const hasQuantityColumn = tableInfo.some(col => col.name === 'quantity');
    
    if (!hasQuantityColumn) {
      console.log('Migrating database: Adding quantity column...');
      db.exec('ALTER TABLE items ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1');
      // Update existing rows to have quantity = 1
      db.exec('UPDATE items SET quantity = 1 WHERE quantity IS NULL');
    }
  } catch (error) {
    console.warn('Migration check failed:', error);
  }
  
  console.log(`Database initialized at ${dbPath}`);
  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    return initDatabase();
  }
  return db;
}

export function getItems(): Item[] {
  const database = getDatabase();
  const rows = database.prepare('SELECT * FROM items ORDER BY createdAt DESC').all() as any[];
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    quantity: row.quantity !== undefined && row.quantity !== null ? row.quantity : 1,
    completed: row.completed,
    createdAt: row.createdAt
  }));
}

export function addItem(name: string, quantity: number = 1): Item {
  const database = getDatabase();
  const createdAt = new Date().toISOString();
  
  const result = database.prepare('INSERT INTO items (name, quantity, completed, createdAt) VALUES (?, ?, ?, ?)').run(
    name,
    quantity,
    0,
    createdAt
  );
  
  return {
    id: result.lastInsertRowid as number,
    name,
    quantity,
    completed: 0,
    createdAt
  };
}

export function updateItem(id: number, updates: { completed?: boolean; quantity?: number }): Item | null {
  const database = getDatabase();
  
  if (updates.completed !== undefined) {
    const completed = updates.completed ? 1 : 0;
    database.prepare('UPDATE items SET completed = ? WHERE id = ?').run(completed, id);
  }
  
  if (updates.quantity !== undefined) {
    database.prepare('UPDATE items SET quantity = ? WHERE id = ?').run(updates.quantity, id);
  }
  
  const row = database.prepare('SELECT * FROM items WHERE id = ?').get(id) as any;
  
  if (!row) {
    return null;
  }
  
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity !== undefined && row.quantity !== null ? row.quantity : 1,
    completed: row.completed,
    createdAt: row.createdAt
  };
}

export function deleteItem(id: number): boolean {
  const database = getDatabase();
  const result = database.prepare('DELETE FROM items WHERE id = ?').run(id);
  
  return result.changes > 0;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

