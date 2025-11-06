# My Secure API

Production-grade Node.js + Express REST API with MongoDB, JWT authentication, and comprehensive security features.

## Features

- **Node.js 20** with **Express 4** and **ESM imports**
- **MongoDB** with Mongoose ODM
- **JWT Authentication** with 2-hour expiration
- **Role-based Access Control** (RBAC) - user/admin roles
- **Security hardening** with helmet, CORS, rate limiting
- **Password hashing** with bcrypt (saltRounds=10)
- **Request validation** with express-validator
- **Centralized error handling**
- **Request logging** with morgan
- **Pagination** with configurable limits

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB running on localhost:27017
- Database: `my_secure_api`
- User: `app` with password `ChangeApp!123`

### Installation

```bash
# Clone and install dependencies
npm install

# Copy environment file and configure
cp .env.example .env

# Edit .env file with your JWT secret
# JWT_SECRET=your_very_secure_jwt_secret_here

# Start development server
npm run dev
```

The API will be available at: **http://localhost:3000/api**

## API Endpoints

### Health Check
- `GET /api/status` - API health status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Recipes
- `GET /api/recipes` - List recipes (with pagination, search, filtering)
- `GET /api/recipes/:id` - Get recipe by ID
- `POST /api/recipes` - Create recipe (authenticated)
- `PATCH /api/recipes/:id` - Update recipe (owner or admin)
- `DELETE /api/recipes/:id` - Delete recipe (admin only)

### Reviews
- `GET /api/recipes/:id/reviews` - Get recipe reviews
- `POST /api/recipes/:id/reviews` - Create review (authenticated)
- `PATCH /api/reviews/:id` - Update review (owner or admin)
- `DELETE /api/reviews/:id` - Delete review (admin only)

## Usage Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Create Recipe
```bash
# Replace YOUR_JWT_TOKEN with actual token from login
curl -X POST http://localhost:3000/api/recipes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Chocolate Chip Cookies",
    "description": "Delicious homemade cookies",
    "ingredients": ["flour", "sugar", "chocolate chips", "butter"],
    "tags": ["dessert", "cookies", "baking"]
  }'
```

### Create Review
```bash
# Replace RECIPE_ID and YOUR_JWT_TOKEN
curl -X POST http://localhost:3000/api/recipes/RECIPE_ID/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "rating": 5,
    "comment": "Amazing recipe! Loved it."
  }'
```

### Search Recipes
```bash
# Search with query and pagination
curl "http://localhost:3000/api/recipes?q=chocolate&page=1&limit=10&tags=dessert"
```

## Environment Variables

Create `.env` file from `.env.example`:

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://app:ChangeApp!123@localhost:27017/my_secure_api?authSource=my_secure_api
JWT_SECRET=your_very_secure_jwt_secret_here
CORS_ORIGINS=http://localhost:5173
```

## Security Features

- JWT tokens expire in 2 hours
- Password hashing with bcrypt (10 rounds)
- CORS restricted to specific origins
- Rate limiting: 100 req/min globally, 10 req/15min for login
- Input validation and sanitization
- Helmet for security headers
- No password hashes in API responses
- Centralized error handling with safe messages

## Development

```bash
# Start development server with hot reload
npm run dev

# Start production server
npm start
```

## Database Schema

### Users
```javascript
{
  email: String (unique),
  password: String (hashed),
  name: String (2-80 chars),
  role: String (user|admin),
  createdAt: Date
}
```

### Recipes
```javascript
{
  title: String (2-140 chars),
  description: String (0-2000 chars),
  ingredients: [String],
  tags: [String],
  author: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

### Reviews
```javascript
{
  recipe: ObjectId (Recipe),
  author: ObjectId (User),
  rating: Number (1-5),
  comment: String (0-1000 chars),
  createdAt: Date
}
```

## License

ISC