# Backend Setup Script

This script helps set up the backend environment and database.

## Quick Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the application
python app.py
```

## Manual Database Setup

If you want to manually set up the database with sample data:

```bash
# Create database from schema
sqlite3 ecommerce.db < ../database/init.sql

# Add sample data
sqlite3 ecommerce.db < ../database/sample_data.sql
```

## Testing the API

Once the server is running, you can test the API endpoints:

```bash
# Test product listing
curl http://localhost:5000/api/products

# Test user registration
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","first_name":"Test","last_name":"User"}'
```

## Environment Variables

For production deployment, consider setting these environment variables:

- `FLASK_ENV=production`
- `SECRET_KEY=your-secret-key-here`
- `DATABASE_URL=your-database-url`
