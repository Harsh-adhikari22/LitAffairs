-- Sample data insertion script
-- Run this after init.sql to populate the database with sample data

-- Insert sample users (passwords are hashed versions of 'password123')
INSERT INTO user (email, password, first_name, last_name) VALUES
('john.doe@example.com', 'scrypt:32768:8:1$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKz2K', 'John', 'Doe'),
('jane.smith@example.com', 'scrypt:32768:8:1$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKz2K', 'Jane', 'Smith'),
('bob.wilson@example.com', 'scrypt:32768:8:1$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKz2K', 'Bob', 'Wilson');

-- Insert additional sample products
INSERT INTO product (name, description, price, category, image_url, stock) VALUES
('Sony WH-1000XM4', 'Noise-cancelling wireless headphones', 349.99, 'Electronics', 'https://via.placeholder.com/300x300?text=Sony+Headphones', 45),
('Apple Watch Series 9', 'Smartwatch with health monitoring features', 399.99, 'Electronics', 'https://via.placeholder.com/300x300?text=Apple+Watch', 60),
('iPad Pro 12.9"', 'Professional tablet with M2 chip', 1099.99, 'Electronics', 'https://via.placeholder.com/300x300?text=iPad+Pro', 25),
('Nike Dri-FIT T-Shirt', 'Moisture-wicking athletic t-shirt', 29.99, 'Fashion', 'https://via.placeholder.com/300x300?text=Nike+T-Shirt', 200),
('Adidas Track Pants', 'Comfortable athletic track pants', 59.99, 'Fashion', 'https://via.placeholder.com/300x300?text=Adidas+Pants', 150),
('Zara Blazer', 'Professional blazer for office wear', 79.99, 'Fashion', 'https://via.placeholder.com/300x300?text=Zara+Blazer', 80),
('To Kill a Mockingbird', 'Classic American novel by Harper Lee', 14.99, 'Books', 'https://via.placeholder.com/300x300?text=Mockingbird', 180),
('JavaScript: The Good Parts', 'Essential JavaScript programming guide', 39.99, 'Books', 'https://via.placeholder.com/300x300?text=JS+Book', 120),
('1984', 'Dystopian novel by George Orwell', 13.99, 'Books', 'https://via.placeholder.com/300x300?text=1984', 160),
('Vitamix Blender', 'High-performance blender for smoothies', 449.99, 'Home', 'https://via.placeholder.com/300x300?text=Vitamix', 20),
('Roomba i7+', 'Self-emptying robot vacuum', 599.99, 'Home', 'https://via.placeholder.com/300x300?text=Roomba', 30),
('Nespresso Machine', 'Espresso machine with milk frother', 199.99, 'Home', 'https://via.placeholder.com/300x300?text=Nespresso', 40);

-- Insert sample carts for users
INSERT INTO cart (user_id) VALUES
(1), (2), (3);

-- Insert sample cart items
INSERT INTO cart_item (cart_id, product_id, quantity) VALUES
(1, 1, 1),  -- John has iPhone 15 Pro in cart
(1, 4, 2),  -- John has 2 Nike shoes in cart
(2, 2, 1),  -- Jane has MacBook Air in cart
(2, 7, 3),  -- Jane has 3 books in cart
(3, 3, 1);  -- Bob has Galaxy S24 in cart

-- Insert sample wishlist items
INSERT INTO wishlist (user_id, product_id) VALUES
(1, 2),  -- John wants MacBook Air
(1, 10), -- John wants KitchenAid Mixer
(2, 1),  -- Jane wants iPhone 15 Pro
(2, 5),  -- Jane wants Adidas shoes
(3, 2),  -- Bob wants MacBook Air
(3, 8);  -- Bob wants Python book

-- Insert sample orders
INSERT INTO "order" (user_id, total_amount, status, shipping_address, payment_method) VALUES
(1, 1299.98, 'delivered', '123 Main St, New York, NY 10001', 'credit_card'),
(2, 89.97, 'shipped', '456 Oak Ave, Los Angeles, CA 90210', 'paypal'),
(3, 799.99, 'pending', '789 Pine Rd, Chicago, IL 60601', 'credit_card');

-- Insert sample order items
INSERT INTO order_item (order_id, product_id, quantity, price) VALUES
(1, 1, 1, 999.99),  -- John's order: iPhone 15 Pro
(1, 4, 2, 150.00), -- John's order: 2 Nike shoes
(2, 7, 3, 12.99),  -- Jane's order: 3 Great Gatsby books
(3, 3, 1, 799.99); -- Bob's order: Galaxy S24
