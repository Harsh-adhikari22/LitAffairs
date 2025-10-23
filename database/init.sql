-- E-commerce Database Schema
-- This script creates all necessary tables for the e-commerce platform

-- Users table
CREATE TABLE IF NOT EXISTS user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(120) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS product (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    price FLOAT NOT NULL,
    category VARCHAR(50) NOT NULL,
    image_url VARCHAR(200),
    stock INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user (id)
);

-- Cart Items table
CREATE TABLE IF NOT EXISTS cart_item (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES cart (id),
    FOREIGN KEY (product_id) REFERENCES product (id)
);

-- Wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user (id),
    FOREIGN KEY (product_id) REFERENCES product (id),
    UNIQUE(user_id, product_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS "order" (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_amount FLOAT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    shipping_address TEXT,
    payment_method VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user (id)
);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_item (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price FLOAT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES "order" (id),
    FOREIGN KEY (product_id) REFERENCES product (id)
);

-- Insert sample products
INSERT INTO product (name, description, price, category, image_url, stock) VALUES
('iPhone 15 Pro', 'Latest iPhone with advanced camera system and A17 Pro chip', 999.99, 'Electronics', 'https://via.placeholder.com/300x300?text=iPhone+15+Pro', 50),
('MacBook Air M2', 'Ultra-thin laptop with M2 chip and all-day battery life', 1199.99, 'Electronics', 'https://via.placeholder.com/300x300?text=MacBook+Air+M2', 30),
('Samsung Galaxy S24', 'Android flagship with AI-powered features', 799.99, 'Electronics', 'https://via.placeholder.com/300x300?text=Galaxy+S24', 40),
('Nike Air Max 270', 'Comfortable running shoes with Max Air cushioning', 150.00, 'Fashion', 'https://via.placeholder.com/300x300?text=Nike+Air+Max', 100),
('Adidas Ultraboost 22', 'High-performance running shoes', 180.00, 'Fashion', 'https://via.placeholder.com/300x300?text=Adidas+Ultraboost', 80),
('Levi''s 501 Jeans', 'Classic straight-fit jeans', 89.99, 'Fashion', 'https://via.placeholder.com/300x300?text=Levi+501', 60),
('The Great Gatsby', 'Classic American novel by F. Scott Fitzgerald', 12.99, 'Books', 'https://via.placeholder.com/300x300?text=Great+Gatsby', 200),
('Python Programming', 'Complete guide to Python programming', 49.99, 'Books', 'https://via.placeholder.com/300x300?text=Python+Book', 150),
('Dune', 'Epic science fiction novel by Frank Herbert', 15.99, 'Books', 'https://via.placeholder.com/300x300?text=Dune', 120),
('KitchenAid Mixer', 'Stand mixer for baking and cooking', 299.99, 'Home', 'https://via.placeholder.com/300x300?text=KitchenAid', 25),
('Instant Pot', 'Multi-functional pressure cooker', 99.99, 'Home', 'https://via.placeholder.com/300x300?text=Instant+Pot', 50),
('Dyson Vacuum', 'Powerful cordless vacuum cleaner', 399.99, 'Home', 'https://via.placeholder.com/300x300?text=Dyson+Vacuum', 35);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_email ON user(email);
CREATE INDEX IF NOT EXISTS idx_product_category ON product(category);
CREATE INDEX IF NOT EXISTS idx_product_name ON product(name);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_item_cart ON cart_item(cart_id);
CREATE INDEX IF NOT EXISTS idx_cart_item_product ON cart_item(product_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_product ON wishlist(product_id);
CREATE INDEX IF NOT EXISTS idx_order_user ON "order"(user_id);
CREATE INDEX IF NOT EXISTS idx_order_item_order ON order_item(order_id);
CREATE INDEX IF NOT EXISTS idx_order_item_product ON order_item(product_id);
