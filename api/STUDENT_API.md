# MercadoBazaar Watchlist API

Laravel 11 REST API for tracking Hypixel SkyBlock marketplace items.

## Setup

Run these commands from `Website/api/`:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
```

Server runs at `http://127.0.0.1:8000`.

The Laravel project lives at `Website/api/`.
The static frontend lives at `Website/html/watchlist.html`.

## Endpoints

### Health

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/health` | Check that the API is running |

Response:

```json
{ "status": "ok", "api": "MercadoBazaar Watchlist API" }
```

### Watchlist

All watchlist endpoints are public. No authentication is required.

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/watchlist` | List all watchlist items |
| GET | `/api/watchlist?search=gold` | Search by item name or Hypixel ID |
| GET | `/api/watchlist/{id}` | Get one watchlist item |
| POST | `/api/watchlist` | Add a watchlist item |
| PUT | `/api/watchlist/{id}` | Update a watchlist item |
| DELETE | `/api/watchlist/{id}` | Delete a watchlist item |

### Request Body For POST And PUT

```json
{
  "item_name": "Enchanted Diamond",
  "hypixel_id": "ENCHANTED_DIAMOND"
}
```

| Field | Type | Rules |
|-------|------|-------|
| `item_name` | string | required, max 255 |
| `hypixel_id` | string | required, max 255 |

### Example Responses

GET `/api/watchlist`:

```json
[
  {
    "id": 1,
    "item_name": "Enchanted Diamond",
    "hypixel_id": "ENCHANTED_DIAMOND",
    "created_at": "...",
    "updated_at": "..."
  }
]
```

POST `/api/watchlist` returns `201 Created`:

```json
{
  "id": 6,
  "item_name": "Enchanted Diamond",
  "hypixel_id": "ENCHANTED_DIAMOND",
  "created_at": "...",
  "updated_at": "..."
}
```

DELETE `/api/watchlist/{id}`:

```json
{ "message": "Watchlist item deleted successfully." }
```

Validation error:

```json
{ "message": "Validation failed.", "errors": { "item_name": ["The item name field is required."] } }
```

## Frontend

Open `Website/html/watchlist.html` in a browser.
The Watchlist Manager page connects to `http://127.0.0.1:8000/api` using `fetch()` and supports:

- View all watchlist items with live Hypixel Bazaar prices
- Backend search with a 300ms debounce
- Add, edit, and delete items
- Success toast notifications
