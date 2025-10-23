# LitAffairs E-commerce Platform

A full-stack e-commerce platform built with Python Flask backend and vanilla JavaScript frontend.

## Features

- **User Authentication**: Login and registration system
- **Product Management**: Browse, search, and filter products by category
- **Shopping Cart**: Add/remove items, update quantities
- **Wishlist**: Save products for later
- **Order Management**: Complete checkout process and view order history
- **Responsive Design**: Modern, mobile-friendly interface

## Project Structure

```
LitAffairs/
├── backend/
│   ├── app.py              # Flask application
│   ├── models.py           # Database models
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # CSS styles
│   └── script.js           # JavaScript functionality
├── database/
│   ├── init.sql            # Database schema
│   └── sample_data.sql     # Sample data
└── README.md               # This file
```

## Setup Instructions

### Prerequisites

- Python 3.7 or higher
- pip (Python package installer)
- A modern web browser

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Initialize the database:**
   ```bash
   python app.py
   ```
   This will create the SQLite database with all necessary tables.

5. **The backend server will start on http://localhost:5002**

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Open the application:**
   - Simply open `index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     # Using Python's built-in server
     python -m http.server 8000
     # Then visit http://localhost:8000
     ```

### Database Setup (Optional)

If you want to add sample data to the database:

1. **Install SQLite3** (if not already installed)

2. **Run the initialization script:**
   ```bash
   sqlite3 ecommerce.db < ../database/init.sql
   ```

3. **Add sample data:**
   ```bash
   sqlite3 ecommerce.db < ../database/sample_data.sql
   ```

## Usage

### Starting the Application

1. **Start the backend server:**
   ```bash
   cd backend
   python3 app.py
   ```

2. **Open the frontend:**
   - Open `frontend/index.html` in your browser
   - Or visit http://localhost:8000 if using a local server

### Using the Application

1. **Register/Login**: Click the user icon to register a new account or login
2. **Browse Products**: Use the search bar or category filters to find products
3. **Add to Cart**: Click "Add to Cart" on any product
4. **View Cart**: Click the cart icon to see your items
5. **Add to Wishlist**: Click the heart icon to save products for later
6. **Checkout**: Click "Proceed to Checkout" in the cart to place an order
7. **View Orders**: Click "My Orders" to see your order history

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user

### Products
- `GET /api/products` - Get all products (with optional search/category filters)
- `GET /api/products/<id>` - Get specific product

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `DELETE /api/cart/remove/<id>` - Remove item from cart

### Wishlist
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/add` - Add item to wishlist
- `DELETE /api/wishlist/remove/<id>` - Remove item from wishlist

### Orders
- `POST /api/checkout` - Create new order
- `GET /api/orders` - Get user's orders

## Database Schema

The application uses SQLite with the following main tables:

- **users**: User accounts and authentication
- **products**: Product catalog
- **carts**: User shopping carts
- **cart_items**: Items in shopping carts
- **wishlists**: User wishlists
- **orders**: Order records
- **order_items**: Items in orders

## Customization

### Adding New Products

You can add products directly to the database or extend the API to include admin functionality.

### Styling

Modify `frontend/styles.css` to customize the appearance of the application.

### Features

The modular structure makes it easy to add new features:
- Add new API endpoints in `backend/app.py`
- Extend the frontend functionality in `frontend/script.js`
- Add new database models in `backend/models.py`

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure the backend is running and CORS is properly configured
2. **Database Errors**: Ensure the database file is created and accessible
3. **Session Issues**: Check that cookies are enabled in your browser

### Debug Mode

The Flask app runs in debug mode by default. Check the console for detailed error messages.

## Security Notes

- Change the `SECRET_KEY` in production
- Use environment variables for sensitive configuration
- Implement proper input validation and sanitization
- Use HTTPS in production
- Consider implementing rate limiting for API endpoints

## License

This project is for educational purposes. Feel free to use and modify as needed.
