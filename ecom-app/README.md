# BharatStore — E-Commerce + ERPNext Integration

A complete React.js + Node.js e-commerce application ready to integrate with ERPNext.

## Quick Start

### 1. Start Backend
```bash
cd backend
npm install
npm start
```
Backend runs on: http://localhost:3001

### 2. Start Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs on: http://localhost:3000

## Features

- **Product Listing** — Grid view with images, prices, stock status
- **Category Filter** — Filter by item group (Furniture, Electronics, etc.)
- **Search** — Search products by name, code, or description
- **Sort** — Price low/high, alphabetical
- **Stock Indicator** — Green (in stock), Red (out of stock), Yellow (low stock)
- **Shopping Cart** — Add, remove, update quantities
- **Checkout** — Customer details form with order placement
- **Order Confirmation** — Success page with order ID

## ERPNext Integration

### Switch from Mock to ERPNext

1. Edit `backend/.env`:
```
USE_ERPNEXT=true
ERPNEXT_URL=http://your-erpnext-site:8000
ERPNEXT_API_KEY=your_key
ERPNEXT_API_SECRET=your_secret
ERPNEXT_WAREHOUSE=Finished Goods - BC
ERPNEXT_PRICE_LIST=Standard Selling
```

2. Generate API keys in ERPNext:
   - Go to `/app/user` → Your User → API Access → Generate Keys

3. Restart backend: `npm start`

### What ERPNext Integration Does

| Feature | Mock Mode | ERPNext Mode |
|---------|-----------|--------------|
| Products | 12 sample products | Real items from ERPNext |
| Stock | Static numbers | Live from Bin doctype |
| Prices | Fixed mock prices | From Item Price / Price List |
| Orders | Stored in memory | Creates Sales Order in ERPNext |
| Categories | From mock data | From Item Group doctype |

### ERPNext Data Flow

```
Manufacturing (BOM → Work Order → Stock Entry)
    ↓
Finished Goods Warehouse (Bin.actual_qty > 0)
    ↓
Node.js Backend fetches via REST API
    ↓
React Frontend displays products
    ↓
Customer places order
    ↓
Backend creates Sales Order in ERPNext
    ↓
ERPNext: Sales Order → Delivery Note → Sales Invoice
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | All products (with filters) |
| GET | /api/products/:code | Single product |
| GET | /api/products/:code/stock | Live stock check |
| GET | /api/categories | Item groups |
| POST | /api/orders | Place order |
| GET | /api/orders | List orders |
| POST | /api/cache/clear | Clear product cache |

### Query Parameters for /api/products

- `category` — Filter by item group
- `search` — Search term
- `sort` — `price_low`, `price_high`, `name`
- `in_stock` — `true` to show only in-stock items

## Project Structure

```
ecom-app/
├── backend/
│   ├── server.js              # Express server
│   ├── routes/
│   │   ├── products.js        # Product & category routes
│   │   └── orders.js          # Order placement routes
│   ├── services/
│   │   ├── mock.js            # Mock data (12 products)
│   │   └── erpnext.js         # ERPNext API integration
│   ├── .env                   # Configuration
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js             # Routes
│   │   ├── components/
│   │   │   ├── Header.js      # Nav + search + cart
│   │   │   ├── Home.js        # Product grid + filters
│   │   │   ├── ProductCard.js  # Product card
│   │   │   ├── ProductDetail.js # Full product page
│   │   │   ├── CartPage.js    # Shopping cart
│   │   │   ├── Checkout.js    # Checkout form
│   │   │   └── OrderSuccess.js # Confirmation
│   │   ├── context/
│   │   │   └── CartContext.js  # Cart state management
│   │   ├── hooks/
│   │   │   └── useProducts.js  # API hooks
│   │   └── styles/
│   │       └── App.css         # Full stylesheet
│   └── package.json
└── README.md
```

## Tech Stack

- **Frontend**: React 18, React Router 6, React Toastify
- **Backend**: Express.js, Axios, dotenv
- **Styling**: Custom CSS (DM Sans + Playfair Display)
- **Integration**: ERPNext REST API

---
Built for Bharat Clouds Private Limited
