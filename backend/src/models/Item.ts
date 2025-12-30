export interface Item {
  id: number;
  name: string;
  quantity: number;
  completed: number; // 0 or 1 for SQLite boolean
  createdAt: string;
}

export interface CreateItemRequest {
  name: string;
  quantity?: number;
}

export interface UpdateItemRequest {
  completed?: boolean;
  quantity?: number;
}

