from flask import Flask, request, jsonify, session
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from datetime import datetime
import os
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///ecommerce.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
CORS(app, 
     origins=['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:8000', 'http://127.0.0.1:8000', 'http://localhost:5002', 'http://127.0.0.1:5002'],
     supports_credentials=True,
     allow_headers=['Content-Type', 'Authorization'],
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])

# Database Models
class User(db.Model):
    __tablename__ = 'user'
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    cart = db.relationship('Cart', backref='user', uselist=False)
    wishlist_items = db.relationship('Wishlist', backref='user')
    orders = db.relationship('Order', backref='user')

class Product(db.Model):
    __tablename__ = 'product'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    image_url = db.Column(db.String(200))
    stock = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    cart_items = db.relationship('CartItem', backref='product')
    wishlist_items = db.relationship('Wishlist', backref='product')
    order_items = db.relationship('OrderItem', backref='product')

class Cart(db.Model):
    __tablename__ = 'cart'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    items = db.relationship('CartItem', backref='cart')

class CartItem(db.Model):
    __tablename__ = 'cart_item'
    id = db.Column(db.Integer, primary_key=True)
    cart_id = db.Column(db.Integer, db.ForeignKey('cart.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('product.id'), nullable=False)
    quantity = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Wishlist(db.Model):
    __tablename__ = 'wishlist'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('product.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Ensure unique user-product combination
    __table_args__ = (db.UniqueConstraint('user_id', 'product_id'),)

class Order(db.Model):
    __tablename__ = 'order'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, shipped, delivered
    shipping_address = db.Column(db.Text)
    payment_method = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    items = db.relationship('OrderItem', backref='order')

class OrderItem(db.Model):
    __tablename__ = 'order_item'
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('order.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('product.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)  # Price at time of order

# Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password are required'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'User already exists'}), 400
    
    user = User(
        email=data['email'],
        password=generate_password_hash(data['password']),
        first_name=data.get('first_name', ''),
        last_name=data.get('last_name', '')
    )
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User created successfully', 'user_id': user.id}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password are required'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if user and check_password_hash(user.password, data['password']):
        session['user_id'] = user.id
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name
            }
        }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logged out successfully'}), 200

@app.route('/api/products', methods=['GET'])
def get_products():
    search = request.args.get('search', '')
    category = request.args.get('category', '')
    
    query = Product.query
    
    if search:
        query = query.filter(Product.name.contains(search) | Product.description.contains(search))
    
    if category:
        query = query.filter_by(category=category)
    
    products = query.all()
    
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'description': p.description,
        'price': p.price,
        'category': p.category,
        'image_url': p.image_url,
        'stock': p.stock
    } for p in products]), 200

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    return jsonify({
        'id': product.id,
        'name': product.name,
        'description': product.description,
        'price': product.price,
        'category': product.category,
        'image_url': product.image_url,
        'stock': product.stock
    }), 200

@app.route('/api/cart', methods=['GET'])
def get_cart():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    cart = Cart.query.filter_by(user_id=session['user_id']).first()
    if not cart:
        cart = Cart(user_id=session['user_id'])
        db.session.add(cart)
        db.session.commit()
    
    items = CartItem.query.filter_by(cart_id=cart.id).all()
    
    return jsonify([{
        'id': item.id,
        'product': {
            'id': item.product.id,
            'name': item.product.name,
            'price': item.product.price,
            'image_url': item.product.image_url
        },
        'quantity': item.quantity
    } for item in items]), 200

@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    data = request.get_json()
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)
    
    cart = Cart.query.filter_by(user_id=session['user_id']).first()
    if not cart:
        cart = Cart(user_id=session['user_id'])
        db.session.add(cart)
        db.session.commit()
    
    existing_item = CartItem.query.filter_by(cart_id=cart.id, product_id=product_id).first()
    
    if existing_item:
        existing_item.quantity += quantity
    else:
        new_item = CartItem(cart_id=cart.id, product_id=product_id, quantity=quantity)
        db.session.add(new_item)
    
    db.session.commit()
    return jsonify({'message': 'Item added to cart'}), 200

@app.route('/api/cart/remove/<int:item_id>', methods=['DELETE'])
def remove_from_cart(item_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    item = CartItem.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    
    return jsonify({'message': 'Item removed from cart'}), 200

@app.route('/api/wishlist', methods=['GET'])
def get_wishlist():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    wishlist_items = Wishlist.query.filter_by(user_id=session['user_id']).all()
    
    return jsonify([{
        'id': item.id,
        'product': {
            'id': item.product.id,
            'name': item.product.name,
            'price': item.product.price,
            'image_url': item.product.image_url
        }
    } for item in wishlist_items]), 200

@app.route('/api/wishlist/add', methods=['POST'])
def add_to_wishlist():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    data = request.get_json()
    product_id = data.get('product_id')
    
    existing_item = Wishlist.query.filter_by(user_id=session['user_id'], product_id=product_id).first()
    
    if existing_item:
        return jsonify({'error': 'Item already in wishlist'}), 400
    
    wishlist_item = Wishlist(user_id=session['user_id'], product_id=product_id)
    db.session.add(wishlist_item)
    db.session.commit()
    
    return jsonify({'message': 'Item added to wishlist'}), 200

@app.route('/api/wishlist/remove/<int:item_id>', methods=['DELETE'])
def remove_from_wishlist(item_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    item = Wishlist.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    
    return jsonify({'message': 'Item removed from wishlist'}), 200

@app.route('/api/checkout', methods=['POST'])
def checkout():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    data = request.get_json()
    
    cart = Cart.query.filter_by(user_id=session['user_id']).first()
    if not cart:
        return jsonify({'error': 'Cart is empty'}), 400
    
    cart_items = CartItem.query.filter_by(cart_id=cart.id).all()
    if not cart_items:
        return jsonify({'error': 'Cart is empty'}), 400
    
    # Create order
    order = Order(
        user_id=session['user_id'],
        total_amount=sum(item.product.price * item.quantity for item in cart_items),
        status='pending',
        shipping_address=data.get('shipping_address', ''),
        payment_method=data.get('payment_method', '')
    )
    db.session.add(order)
    db.session.commit()
    
    # Create order items
    for item in cart_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            price=item.product.price
        )
        db.session.add(order_item)
    
    # Clear cart
    CartItem.query.filter_by(cart_id=cart.id).delete()
    
    db.session.commit()
    
    return jsonify({'message': 'Order created successfully', 'order_id': order.id}), 200

@app.route('/api/orders', methods=['GET'])
def get_orders():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    orders = Order.query.filter_by(user_id=session['user_id']).all()
    
    return jsonify([{
        'id': order.id,
        'total_amount': order.total_amount,
        'status': order.status,
        'created_at': order.created_at.isoformat(),
        'items': [{
            'product_name': item.product.name,
            'quantity': item.quantity,
            'price': item.price
        } for item in order.items]
    } for order in orders]), 200

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # Add some sample products if database is empty
        if Product.query.count() == 0:
            sample_products = [
                Product(name='iPhone 15 Pro', description='Latest iPhone with advanced camera system and A17 Pro chip', price=999.99, category='Electronics', stock=50),
                Product(name='MacBook Air M2', description='Ultra-thin laptop with M2 chip and all-day battery life', price=1199.99, category='Electronics', stock=30),
                Product(name='Samsung Galaxy S24', description='Android flagship with AI-powered features', price=799.99, category='Electronics', stock=40),
                Product(name='Nike Air Max 270', description='Comfortable running shoes with Max Air cushioning', price=150.00, category='Fashion', stock=100),
                Product(name='Adidas Ultraboost 22', description='High-performance running shoes', price=180.00, category='Fashion', stock=80),
                Product(name="Levi's 501 Jeans", description='Classic straight-fit jeans', price=89.99, category='Fashion', stock=60),
                Product(name='The Great Gatsby', description='Classic American novel by F. Scott Fitzgerald', price=12.99, category='Books', stock=200),
                Product(name='Python Programming', description='Complete guide to Python programming', price=49.99, category='Books', stock=150),
                Product(name='Dune', description='Epic science fiction novel by Frank Herbert', price=15.99, category='Books', stock=120),
                Product(name='KitchenAid Mixer', description='Stand mixer for baking and cooking', price=299.99, category='Home', stock=25),
                Product(name='Instant Pot', description='Multi-functional pressure cooker', price=99.99, category='Home', stock=50),
                Product(name='Dyson Vacuum', description='Powerful cordless vacuum cleaner', price=399.99, category='Home', stock=35),
            ]
            for product in sample_products:
                db.session.add(product)
            db.session.commit()
            print("Sample products added to database")
    
    print("Starting Flask server on http://localhost:5002")
    app.run(debug=True, port=5002)