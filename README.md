# Dont use this project for anything

This thing was literally vibecoded to me add something to my own homelab because I needed a better solution for the shopping list we have at home. Grocy would be too overpowered for my needs and my own family so I downloaded cursor and asked to it make this thing. I could've written this myself but I didnt want to spend time on something this simple and ending up feature creeping it out. This is as good as it gets and I do not plan to maintain this unless it gives me issues.

# SimpleCart

A lightweight shopping cart application with separate frontend and backend projects. Designed for low-power devices with a minimal vanilla JavaScript frontend and a Node.js/Express backend.

## Features

- Add items to cart by selecting from predefined category items or adding custom items
- Save custom items to categories for future quick selection
- Mark items as completed
- Remove items from cart
- Categories configured externally via JSON file
- Cart items stored in SQLite database

## Project Structure

```
simplecart/
├── frontend/          # Vanilla JavaScript frontend (minimal)
│   ├── index.html
│   ├── app.js
│   ├── api.js
│   └── style.css
├── backend/           # Node.js + Express backend
│   ├── src/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── database/
│   │   ├── config/
│   │   └── server.ts
│   ├── data/          # SQLite database (created at runtime)
│   └── package.json
└── docker-compose.yml
```

## Development Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:3000`

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Serve the static files using any HTTP server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js (if you have npx)
   npx serve -p 8000
   ```

3. Open `http://localhost:8000` in your browser

**Note**: For local development, you may need to set `window.API_URL` before the scripts load. Add this to `index.html`:
   ```html
   <script>
     window.API_URL = 'http://localhost:3000/api';
   </script>
   ```
   Or update `API_BASE_URL` in `frontend/api.js` directly.

## Docker Deployment

### Using Docker Compose

1. Build and start the services:
   ```bash
   docker-compose up -d
   ```

2. Access the application:
   - Frontend: `http://localhost:8080`
   - Backend API: `http://localhost:3000`

3. To view logs:
   ```bash
   docker-compose logs -f
   ```

4. To stop the services:
   ```bash
   docker-compose down
   ```

### Volume Mounts

- `categories.json` is mounted for easy configuration updates
- SQLite database directory (`backend/data`) is mounted for data persistence
- Frontend files are mounted for easy updates
- All persist across container restarts

### Services

- **backend**: Node.js/Express API server (port 3000)
- **frontend**: Nginx server serving static files (port 8080)
  - Proxies `/api` requests to the backend service
  - Serves frontend static files

## Configuration

### Categories

Categories are configured in `backend/src/config/categories.json`. You can:
- Edit the file directly and restart the container
- Add items to categories via the API (POST `/api/categories/:id/items`)

Example format:
```json
[
  {
    "id": "1",
    "name": "Bakery",
    "items": ["Bread", "Bagels", "Croissants", "Muffins"]
  }
]
```

### Environment Variables

- `PORT`: Backend server port (default: 3000)
- `CATEGORIES_CONFIG_PATH`: Path to categories.json file
- `DB_PATH`: Path to SQLite database file
- `API_URL`: Frontend API base URL (for frontend/api.js)

## API Endpoints

- `GET /api/items` - Get all cart items
- `POST /api/items` - Add new item to cart
- `PATCH /api/items/:id` - Update item (mark as completed)
- `DELETE /api/items/:id` - Remove item
- `GET /api/categories` - Get all categories with their items
- `POST /api/categories/:id/items` - Add item to a category

## External Database Access

The SQLite database file (`backend/data/cart.db`) can be accessed externally when mounted as a Docker volume. External tools like DB Browser for SQLite or the `sqlite3` CLI can connect directly to the database file.

**Note**: SQLite is file-based, not network-based. Access is via the file system, not a network connection.

## License

ISC

