// Mock data structured exactly like ERPNext API responses
// When you switch to ERPNext, the frontend won't need any changes

const mockProducts = [
    // ── Groceries ──
    {
        item_code: "GR-RICE-001",
        item_name: "Premium Basmati Rice 5kg",
        description: "Aged long-grain basmati rice with aromatic fragrance. Perfect for biryani, pulao, and everyday cooking. Naturally gluten-free.",
        item_group: "Groceries",
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&h=400&fit=crop",
        price: 549,
        mrp: 699,
        currency: "INR",
        stock_qty: 200,
        in_stock: true,
        uom: "Pkg",
        weight: 5,
        brand: "India Gate",
        rating: 4.5,
        reviews: 8920
    },
    {
        item_code: "GR-OIL-002",
        item_name: "Extra Virgin Olive Oil 1L",
        description: "Cold-pressed extra virgin olive oil imported from Spain. Rich in antioxidants, ideal for salads, cooking, and dressings.",
        item_group: "Groceries",
        image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&h=400&fit=crop",
        price: 799,
        mrp: 999,
        currency: "INR",
        stock_qty: 85,
        in_stock: true,
        uom: "Bottle",
        weight: 1,
        brand: "Borges",
        rating: 4.3,
        reviews: 3450
    },
    {
        item_code: "GR-HONEY-003",
        item_name: "Organic Wild Honey 500g",
        description: "100% pure organic wild forest honey. No added sugar, no preservatives. Raw and unprocessed for maximum health benefits.",
        item_group: "Groceries",
        image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&h=400&fit=crop",
        price: 449,
        mrp: 599,
        currency: "INR",
        stock_qty: 120,
        in_stock: true,
        uom: "Jar",
        weight: 0.5,
        brand: "Dabur",
        rating: 4.4,
        reviews: 5670
    },
    {
        item_code: "GR-TEA-004",
        item_name: "Green Tea Collection 100 Bags",
        description: "Premium green tea bags with natural flavors — jasmine, mint, lemon, and classic. Packed with antioxidants for daily wellness.",
        item_group: "Groceries",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=400&fit=crop",
        price: 399,
        mrp: 550,
        currency: "INR",
        stock_qty: 300,
        in_stock: true,
        uom: "Box",
        weight: 0.2,
        brand: "Tetley",
        rating: 4.2,
        reviews: 4210
    },
    // ── Electronics ──
    {
        item_code: "EL-EARBUDS-001",
        item_name: "Wireless Earbuds Pro",
        description: "True wireless earbuds with active noise cancellation, 32-hour battery life, IPX5 water resistance, and premium sound quality.",
        item_group: "Electronics",
        image: "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=600&h=400&fit=crop",
        price: 2999,
        mrp: 4999,
        currency: "INR",
        stock_qty: 150,
        in_stock: true,
        uom: "Nos",
        weight: 0.05,
        brand: "boAt",
        rating: 4.4,
        reviews: 12400
    },
    {
        item_code: "EL-WATCH-002",
        item_name: "Smart Watch Ultra",
        description: "Feature-rich smartwatch with AMOLED display, heart rate monitor, SpO2, GPS, sleep tracking, and 14-day battery life.",
        item_group: "Electronics",
        image: "https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=600&h=400&fit=crop",
        price: 3499,
        mrp: 5999,
        currency: "INR",
        stock_qty: 75,
        in_stock: true,
        uom: "Nos",
        weight: 0.06,
        brand: "Noise",
        rating: 4.3,
        reviews: 8900
    },
    {
        item_code: "EL-SPEAKER-003",
        item_name: "Bluetooth Speaker 20W",
        description: "Portable Bluetooth 5.3 speaker with 20W stereo output, 12-hour playtime, RGB lights, and IPX7 waterproof design.",
        item_group: "Electronics",
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=400&fit=crop",
        price: 1999,
        mrp: 3499,
        currency: "INR",
        stock_qty: 0,
        in_stock: false,
        uom: "Nos",
        weight: 0.55,
        brand: "JBL",
        rating: 4.5,
        reviews: 15600
    },
    {
        item_code: "EL-CHARGER-004",
        item_name: "20000mAh Power Bank",
        description: "Slim 20000mAh portable charger with 22.5W fast charging, dual USB-C ports, LED display, and airline-safe design.",
        item_group: "Electronics",
        image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&h=400&fit=crop",
        price: 1499,
        mrp: 2199,
        currency: "INR",
        stock_qty: 180,
        in_stock: true,
        uom: "Nos",
        weight: 0.35,
        brand: "Ambrane",
        rating: 4.1,
        reviews: 6780
    },
    // ── Books ──
    {
        item_code: "BK-ATOMIC-001",
        item_name: "Atomic Habits",
        description: "By James Clear — An easy and proven way to build good habits and break bad ones. #1 New York Times bestseller with over 10 million copies sold.",
        item_group: "Books",
        image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=400&fit=crop",
        price: 399,
        mrp: 599,
        currency: "INR",
        stock_qty: 500,
        in_stock: true,
        uom: "Nos",
        weight: 0.3,
        brand: "Penguin",
        rating: 4.7,
        reviews: 24500
    },
    {
        item_code: "BK-SAPIENS-002",
        item_name: "Sapiens: A Brief History",
        description: "By Yuval Noah Harari — A groundbreaking narrative of humanity's creation and evolution. Explores how biology and history have defined us.",
        item_group: "Books",
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=400&fit=crop",
        price: 449,
        mrp: 699,
        currency: "INR",
        stock_qty: 320,
        in_stock: true,
        uom: "Nos",
        weight: 0.4,
        brand: "Harper Collins",
        rating: 4.6,
        reviews: 18900
    },
    {
        item_code: "BK-ALCHEMIST-003",
        item_name: "The Alchemist",
        description: "By Paulo Coelho — A magical fable about following your dreams. One of the best-selling books in history with 150 million copies sold worldwide.",
        item_group: "Books",
        image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&h=400&fit=crop",
        price: 249,
        mrp: 350,
        currency: "INR",
        stock_qty: 0,
        in_stock: false,
        uom: "Nos",
        weight: 0.25,
        brand: "Harper Collins",
        rating: 4.5,
        reviews: 32100
    },
    {
        item_code: "BK-RICHDAD-004",
        item_name: "Rich Dad Poor Dad",
        description: "By Robert Kiyosaki — What the rich teach their kids about money that the poor and middle class do not. The #1 personal finance book of all time.",
        item_group: "Books",
        image: "https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600&h=400&fit=crop",
        price: 299,
        mrp: 499,
        currency: "INR",
        stock_qty: 250,
        in_stock: true,
        uom: "Nos",
        weight: 0.28,
        brand: "Plata Publishing",
        rating: 4.4,
        reviews: 21300
    },
    // ── Mobiles ──
    {
        item_code: "MB-SAMSUNG-001",
        item_name: "Samsung Galaxy M34 5G",
        description: "6.5\" sAMOLED 120Hz display, Exynos 1280 processor, 50MP triple camera, 6000mAh battery, 6GB RAM / 128GB storage.",
        item_group: "Mobiles",
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&h=400&fit=crop",
        price: 13499,
        mrp: 18999,
        currency: "INR",
        stock_qty: 45,
        in_stock: true,
        uom: "Nos",
        weight: 0.21,
        brand: "Samsung",
        rating: 4.2,
        reviews: 14500
    },
    {
        item_code: "MB-IPHONE-002",
        item_name: "iPhone 15 128GB",
        description: "6.1\" Super Retina XDR OLED, A16 Bionic chip, 48MP dual camera with Smart HDR 5, Dynamic Island, USB-C, all-day battery.",
        item_group: "Mobiles",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=400&fit=crop",
        price: 69999,
        mrp: 79900,
        currency: "INR",
        stock_qty: 30,
        in_stock: true,
        uom: "Nos",
        weight: 0.17,
        brand: "Apple",
        rating: 4.6,
        reviews: 28900
    },
    {
        item_code: "MB-ONEPLUS-003",
        item_name: "OnePlus Nord CE3 Lite",
        description: "6.72\" IPS LCD 120Hz, Snapdragon 695, 108MP main camera, 5000mAh battery with 67W SUPERVOOC charging, 8GB RAM / 128GB.",
        item_group: "Mobiles",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&h=400&fit=crop",
        price: 17999,
        mrp: 21999,
        currency: "INR",
        stock_qty: 60,
        in_stock: true,
        uom: "Nos",
        weight: 0.19,
        brand: "OnePlus",
        rating: 4.3,
        reviews: 11200
    },
    {
        item_code: "MB-REDMI-004",
        item_name: "Redmi Note 13 Pro 5G",
        description: "6.67\" AMOLED 120Hz, Snapdragon 7s Gen 2, 200MP main camera with OIS, 5100mAh battery, 67W turbo charging, 8GB / 256GB.",
        item_group: "Mobiles",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=400&fit=crop",
        price: 23999,
        mrp: 29999,
        currency: "INR",
        stock_qty: 0,
        in_stock: false,
        uom: "Nos",
        weight: 0.19,
        brand: "Xiaomi",
        rating: 4.4,
        reviews: 9800
    }
];

async function getProductCatalog() {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockProducts;
}

async function getStock(itemCode) {
    await new Promise(resolve => setTimeout(resolve, 100));
    const product = mockProducts.find(p => p.item_code === itemCode);
    if (!product) return null;
    return { item_code: itemCode, stock_qty: product.stock_qty, in_stock: product.in_stock };
}

async function getProductByCode(itemCode) {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockProducts.find(p => p.item_code === itemCode) || null;
}

async function getItemGroups() {
    return [...new Set(mockProducts.map(p => p.item_group))];
}

// ─── Admin CRUD operations ───
function addProduct(product) {
    mockProducts.push(product);
    return product;
}

function updateProduct(itemCode, updates) {
    const idx = mockProducts.findIndex(p => p.item_code === itemCode);
    if (idx === -1) return null;
    Object.assign(mockProducts[idx], updates);
    mockProducts[idx].in_stock = mockProducts[idx].stock_qty > 0;
    return mockProducts[idx];
}

function deleteProduct(itemCode) {
    const idx = mockProducts.findIndex(p => p.item_code === itemCode);
    if (idx === -1) return false;
    mockProducts.splice(idx, 1);
    return true;
}

module.exports = { getProductCatalog, getStock, getProductByCode, getItemGroups, addProduct, updateProduct, deleteProduct };
