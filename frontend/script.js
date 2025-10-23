// E-commerce Frontend JavaScript
class EcommerceApp {
    constructor() {
        this.apiBase = 'http://localhost:5002/api';
        console.log('🔗 Frontend configured to connect to:', this.apiBase);
        this.currentUser = null;
        this.products = [];
        this.cart = [];
        this.wishlist = [];
        this.orders = [];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.testApiConnection();
        this.loadProducts();
        this.checkAuthStatus();
    }

    async testApiConnection() {
        try {
            console.log('Testing API connection to:', this.apiBase);
            const response = await fetch(`${this.apiBase}/products`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });
            console.log('API connection test - Status:', response.status);
            if (response.ok) {
                console.log('✅ API connection successful');
            } else {
                console.log('❌ API connection failed:', response.status);
            }
        } catch (error) {
            console.log('❌ API connection error:', error.message);
        }
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => this.searchProducts());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchProducts();
        });

        // Category filtering
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterByCategory(e.target.dataset.category));
        });

        // User authentication
        document.getElementById('userBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleUserDropdown();
        });

        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        document.getElementById('loginSubmit').addEventListener('click', () => this.login());
        document.getElementById('registerSubmit').addEventListener('click', () => this.register());
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Cart functionality
        document.getElementById('cartBtn').addEventListener('click', () => this.showCart());
        document.getElementById('wishlistBtn').addEventListener('click', () => this.showWishlist());
        document.getElementById('checkoutBtn').addEventListener('click', () => this.showCheckout());
        document.getElementById('checkoutForm').addEventListener('submit', (e) => this.processCheckout(e));

        // Orders
        document.getElementById('viewOrders').addEventListener('click', () => this.showOrders());

        // Modal close functionality
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                modal.style.display = 'none';
            });
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', () => {
            document.getElementById('userDropdown').style.display = 'none';
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    async loadProducts(category = '', search = '') {
        this.showLoading(true);
        try {
            let url = `${this.apiBase}/products`;
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (category) params.append('category', category);
            if (params.toString()) url += `?${params.toString()}`;

            console.log('Fetching products from:', url);
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });
            
            console.log('Response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const products = await response.json();
            console.log('Products loaded:', products.length);
            
            this.products = products;
            this.renderProducts();
        } catch (error) {
            this.showToast('Error loading products: ' + error.message, 'error');
            console.error('Error loading products:', error);
        } finally {
            this.showLoading(false);
        }
    }

    renderProducts() {
        const grid = document.getElementById('productsGrid');
        grid.innerHTML = '';

        this.products.forEach(product => {
            const productCard = this.createProductCard(product);
            grid.appendChild(productCard);
        });
    }

    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <i class="fas fa-image"></i>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <button class="action-btn add-to-cart" onclick="if(window.app) app.addToCart(${product.id}); else console.error('App not initialized');">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="action-btn add-to-wishlist" onclick="if(window.app) app.addToWishlist(${product.id}); else console.error('App not initialized');">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        `;
        return card;
    }

    async addToCart(productId) {
        if (!this.currentUser) {
            this.showToast('Please login to add items to cart', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/cart/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ product_id: productId, quantity: 1 })
            });

            if (response.ok) {
                this.showToast('Item added to cart', 'success');
                this.loadCart();
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Error adding to cart', 'error');
            }
        } catch (error) {
            this.showToast('Error adding to cart', 'error');
            console.error('Error adding to cart:', error);
        }
    }

    async addToWishlist(productId) {
        if (!this.currentUser) {
            this.showToast('Please login to add items to wishlist', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/wishlist/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ product_id: productId })
            });

            if (response.ok) {
                this.showToast('Item added to wishlist', 'success');
                this.loadWishlist();
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Error adding to wishlist', 'error');
            }
        } catch (error) {
            this.showToast('Error adding to wishlist', 'error');
            console.error('Error adding to wishlist:', error);
        }
    }

    async loadCart() {
        if (!this.currentUser) return;

        try {
            const response = await fetch(`${this.apiBase}/cart`, {
                credentials: 'include'
            });
            const cartItems = await response.json();
            
            this.cart = cartItems;
            this.updateCartCount();
        } catch (error) {
            console.error('Error loading cart:', error);
        }
    }

    async loadWishlist() {
        if (!this.currentUser) return;

        try {
            const response = await fetch(`${this.apiBase}/wishlist`, {
                credentials: 'include'
            });
            const wishlistItems = await response.json();
            
            this.wishlist = wishlistItems;
            this.updateWishlistCount();
        } catch (error) {
            console.error('Error loading wishlist:', error);
        }
    }

    updateCartCount() {
        const count = this.cart.reduce((total, item) => total + item.quantity, 0);
        document.getElementById('cartCount').textContent = count;
    }

    updateWishlistCount() {
        document.getElementById('wishlistCount').textContent = this.wishlist.length;
    }

    showCart() {
        if (!this.currentUser) {
            this.showToast('Please login to view cart', 'error');
            return;
        }

        const modal = document.getElementById('cartModal');
        const cartItems = document.getElementById('cartItems');
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p>Your cart is empty</p>';
        } else {
            cartItems.innerHTML = '';
            let total = 0;

            this.cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-image">
                        <i class="fas fa-image"></i>
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.product.name}</div>
                        <div class="cart-item-price">$${item.product.price.toFixed(2)}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="if(window.app) app.updateQuantity(${item.id}, ${item.quantity - 1}); else console.error('App not initialized');">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="if(window.app) app.updateQuantity(${item.id}, ${item.quantity + 1}); else console.error('App not initialized');">+</button>
                    </div>
                    <button class="remove-item" onclick="if(window.app) app.removeFromCart(${item.id}); else console.error('App not initialized');">Remove</button>
                `;
                cartItems.appendChild(cartItem);
                total += item.product.price * item.quantity;
            });

            document.getElementById('cartTotal').textContent = total.toFixed(2);
        }

        modal.style.display = 'block';
    }

    showWishlist() {
        if (!this.currentUser) {
            this.showToast('Please login to view wishlist', 'error');
            return;
        }

        const modal = document.getElementById('wishlistModal');
        const wishlistItems = document.getElementById('wishlistItems');
        
        if (this.wishlist.length === 0) {
            wishlistItems.innerHTML = '<p>Your wishlist is empty</p>';
        } else {
            wishlistItems.innerHTML = '';

            this.wishlist.forEach(item => {
                const wishlistItem = document.createElement('div');
                wishlistItem.className = 'cart-item';
                wishlistItem.innerHTML = `
                    <div class="cart-item-image">
                        <i class="fas fa-image"></i>
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.product.name}</div>
                        <div class="cart-item-price">$${item.product.price.toFixed(2)}</div>
                    </div>
                    <button class="action-btn add-to-cart" onclick="if(window.app) app.addToCart(${item.product.id}); else console.error('App not initialized');">
                        Add to Cart
                    </button>
                    <button class="remove-item" onclick="if(window.app) app.removeFromWishlist(${item.id}); else console.error('App not initialized');">Remove</button>
                `;
                wishlistItems.appendChild(wishlistItem);
            });
        }

        modal.style.display = 'block';
    }

    async updateQuantity(itemId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeFromCart(itemId);
            return;
        }

        try {
            // For now, we'll remove and re-add the item with new quantity
            // In a real app, you'd have an update endpoint
            const response = await fetch(`${this.apiBase}/cart/remove/${itemId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                // Find the product ID from the cart item
                const cartItem = this.cart.find(item => item.id === itemId);
                if (cartItem) {
                    // Add back with new quantity
                    await this.addToCart(cartItem.product.id, newQuantity);
                }
                this.loadCart();
                this.showCart(); // Refresh cart display
            }
        } catch (error) {
            this.showToast('Error updating quantity', 'error');
            console.error('Error updating quantity:', error);
        }
    }

    async removeFromCart(itemId) {
        try {
            const response = await fetch(`${this.apiBase}/cart/remove/${itemId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                this.showToast('Item removed from cart', 'success');
                this.loadCart();
                this.showCart(); // Refresh cart display
            }
        } catch (error) {
            this.showToast('Error removing item', 'error');
            console.error('Error removing from cart:', error);
        }
    }

    async removeFromWishlist(itemId) {
        try {
            const response = await fetch(`${this.apiBase}/wishlist/remove/${itemId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                this.showToast('Item removed from wishlist', 'success');
                this.loadWishlist();
                this.showWishlist(); // Refresh wishlist display
            }
        } catch (error) {
            this.showToast('Error removing item', 'error');
            console.error('Error removing from wishlist:', error);
        }
    }

    showCheckout() {
        if (!this.currentUser) {
            this.showToast('Please login to checkout', 'error');
            return;
        }

        const modal = document.getElementById('checkoutModal');
        const total = this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        document.getElementById('checkoutTotal').textContent = total.toFixed(2);
        modal.style.display = 'block';
    }

    async processCheckout(event) {
        event.preventDefault();
        
        const shippingAddress = document.getElementById('shippingAddress').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        try {
            const response = await fetch(`${this.apiBase}/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    shipping_address: shippingAddress,
                    payment_method: paymentMethod
                })
            });

            if (response.ok) {
                this.showToast('Order placed successfully!', 'success');
                document.getElementById('checkoutModal').style.display = 'none';
                this.loadCart(); // Refresh cart
                document.getElementById('checkoutForm').reset();
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Error processing order', 'error');
            }
        } catch (error) {
            this.showToast('Error processing order', 'error');
            console.error('Error processing checkout:', error);
        }
    }

    async showOrders() {
        if (!this.currentUser) {
            this.showToast('Please login to view orders', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/orders`, {
                credentials: 'include'
            });
            const orders = await response.json();
            
            const modal = document.getElementById('ordersModal');
            const ordersList = document.getElementById('ordersList');
            
            if (orders.length === 0) {
                ordersList.innerHTML = '<p>No orders found</p>';
            } else {
                ordersList.innerHTML = '';
                orders.forEach(order => {
                    const orderItem = document.createElement('div');
                    orderItem.className = 'order-item';
                    orderItem.innerHTML = `
                        <div class="order-header">
                            <span class="order-id">Order #${order.id}</span>
                            <span class="order-status status-${order.status}">${order.status}</span>
                        </div>
                        <div class="order-total">Total: $${order.total_amount.toFixed(2)}</div>
                        <div class="order-date">Date: ${new Date(order.created_at).toLocaleDateString()}</div>
                        <div class="order-items">
                            ${order.items.map(item => `
                                <div>${item.product_name} x${item.quantity} - $${item.price.toFixed(2)}</div>
                            `).join('')}
                        </div>
                    `;
                    ordersList.appendChild(orderItem);
                });
            }

            modal.style.display = 'block';
        } catch (error) {
            this.showToast('Error loading orders', 'error');
            console.error('Error loading orders:', error);
        }
    }

    async login() {
        const emailElement = document.getElementById('loginEmail');
        const passwordElement = document.getElementById('loginPassword');
        
        if (!emailElement || !passwordElement) {
            console.error('Login form elements not found');
            this.showToast('Login form not found', 'error');
            return;
        }
        
        const email = emailElement.value;
        const password = passwordElement.value;

        if (!email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        try {
            console.log('Attempting login for:', email);
            const response = await fetch(`${this.apiBase}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ email, password })
            });

            console.log('Login response status:', response.status);
            if (response.ok) {
                const data = await response.json();
                console.log('Login successful:', data);
                this.currentUser = data.user;
                this.showToast('Login successful!', 'success');
                this.updateUserInterface();
                
                const dropdown = document.getElementById('userDropdown');
                if (dropdown) {
                    dropdown.style.display = 'none';
                }
                
                const loginForm = document.getElementById('loginForm');
                if (loginForm && loginForm.reset) {
                    loginForm.reset();
                }
                
                this.loadCart();
                this.loadWishlist();
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Login failed', 'error');
            }
        } catch (error) {
            this.showToast('Login error: ' + error.message, 'error');
            console.error('Login error:', error);
        }
    }

    async register() {
        const firstNameElement = document.getElementById('registerFirstName');
        const lastNameElement = document.getElementById('registerLastName');
        const emailElement = document.getElementById('registerEmail');
        const passwordElement = document.getElementById('registerPassword');
        
        if (!firstNameElement || !lastNameElement || !emailElement || !passwordElement) {
            console.error('Register form elements not found');
            this.showToast('Register form not found', 'error');
            return;
        }
        
        const firstName = firstNameElement.value;
        const lastName = lastNameElement.value;
        const email = emailElement.value;
        const password = passwordElement.value;

        if (!firstName || !lastName || !email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    first_name: firstName,
                    last_name: lastName,
                    email,
                    password
                })
            });

            if (response.ok) {
                this.showToast('Registration successful! Please login.', 'success');
                this.showLoginForm();
                
                const registerForm = document.getElementById('registerForm');
                if (registerForm && registerForm.reset) {
                    registerForm.reset();
                }
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Registration failed', 'error');
            }
        } catch (error) {
            this.showToast('Registration error: ' + error.message, 'error');
            console.error('Registration error:', error);
        }
    }

    async logout() {
        try {
            await fetch(`${this.apiBase}/logout`, {
                method: 'POST',
                credentials: 'include'
            });
            
            this.currentUser = null;
            this.cart = [];
            this.wishlist = [];
            this.updateUserInterface();
            this.updateCartCount();
            this.updateWishlistCount();
            this.showToast('Logged out successfully', 'success');
            document.getElementById('userDropdown').style.display = 'none';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    checkAuthStatus() {
        // This would typically check for existing session
        // For now, we'll assume no user is logged in initially
        this.updateUserInterface();
    }

    updateUserInterface() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const userInfo = document.getElementById('userInfo');

        if (!loginForm || !registerForm || !userInfo) {
            console.error('User interface elements not found');
            return;
        }

        if (this.currentUser) {
            loginForm.style.display = 'none';
            registerForm.style.display = 'none';
            userInfo.style.display = 'block';
            
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = this.currentUser.first_name;
            }
        } else {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
            userInfo.style.display = 'none';
        }
    }

    toggleUserDropdown() {
        const dropdown = document.getElementById('userDropdown');
        if (dropdown) {
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        }
    }

    showLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        }
    }

    showRegisterForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
    }

    searchProducts() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            const searchTerm = searchInput.value;
            this.loadProducts('', searchTerm);
        }
    }

    filterByCategory(category) {
        // Update active button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.loadProducts(category);
    }

    showLoading(show) {
        document.getElementById('loadingSpinner').style.display = show ? 'block' : 'none';
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Global app variable
let app;

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing EcommerceApp...');
    app = new EcommerceApp();
    window.app = app; // Make it globally accessible
    console.log('✅ EcommerceApp initialized successfully and available globally');
});

// Also initialize if DOM is already loaded
if (document.readyState === 'loading') {
    // DOM is still loading, wait for DOMContentLoaded
} else {
    // DOM is already loaded
    console.log('DOM already loaded, initializing EcommerceApp...');
    app = new EcommerceApp();
    window.app = app; // Make it globally accessible
    console.log('✅ EcommerceApp initialized successfully and available globally');
}
