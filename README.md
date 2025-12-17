# Product Management API

A robust REST API for managing products with role-based access control, rich validation, rate limiting, caching, and statistical reporting.

---

## Features

- **CRUD** operations for products with public/private visibility
- **Role-Based Access Control (RBAC)** with `admin` and `user` roles
- **Route-level guards** for protected endpoints
- **Validation** using Joi schemas with a centralized validator middleware
- **Rate limiting** to protect APIs from abuse
- **Caching** with Redis for expensive admin statistics
- **Security** enhancements using Helmet and JSON body size limits
- **Logging** with Morgan
- **Consistent error handling** with structured JSON responses
- **Advanced querying**: pagination, filtering, sorting, search, min/max price, category and type filters
- **Statistical reporting**: inventory value, out-of-stock counts, breakdowns by category and type

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis
- **Validation**: Joi
- **Security & Middleware**: Helmet, Morgan, custom rate limiter

---

## Project Structure

```
app.js              # App bootstrap & global middlewares
server.js           # Server start (DB/Redis initialization)
config/             # Database & Redis clients
controllers/        # Request handlers (product logic, stats)
middlewares/        # Validation, auth, rate limit, cache, error handling
models/             # Mongoose models
routes/             # API route definitions
utils/              # Helpers (serialization, pagination filter, AppError)
validation/         # Joi schemas (pagination, product, etc.)
```

---

## Getting Started

### Clone the Repository

```bash
git clone https://github.com/Ahmed-Ma7moud/Product-Management-API
cd Product-Management-API
```

### Environment Setup

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
REDIS_URL=your_redis_connection_string
```

### Installation & Running the Server

```bash
npm install
npm start          # Starts server on PORT
# or
npm run dev        # If nodemon is configured
```

---

## Docker Deployment

You can deploy this application using Docker with cloud-hosted MongoDB (Atlas) and Redis services.

1. **Clone the Repository**

```bash
git clone https://github.com/Ahmed-Ma7moud/Product-Management-API
cd Product-Management-API
```

2. **Create environment file**

```bash
## Linux / MacOS
touch .env
code .
## Windows
## open VSCODE and create .env file
```

3. **Configure environment variables**

Add the following to your `.env` file:

```env
PORT=3000
MONGO_URL=your_cloud_mongodb_connection_string
REDIS_URL=your_cloud_redis_connection_string
```

4. **Build and run with Docker Compose**

```bash
docker compose up --build
```

![Docker Image](https://github.com/Ahmed-Ma7moud/Ahmed-Ma7moud/blob/main/docker.png?raw=true)

---

## API Overview

**Base URL**

```
http://localhost:<PORT>
```

---

## Product Endpoints

### Products

- `GET /api/products`

  - List products with pagination, filtering, sorting, and search

- `POST /api/products`

  - Create a new product
  - **Access**: Admin only

- `GET /api/products/:id`

  - Get product by ID
  - **Access**: Admin can access all, User can access public products only

- `PATCH /api/products/:id`

  - Update product details
  - **Access**: Admin only
  - **Note**: SKU is immutable

- `DELETE /api/products/:id`

  - Delete a product
  - **Access**: Admin only

- `GET /api/products/stats`

  - Retrieve aggregated product statistics
  - **Access**: Admin only
  - **Caching**: Redis (5-minute TTL)

---

## Query Parameters (GET /api/products)

| Parameter  | Type   | Description                              | Default     |
| ---------- | ------ | ---------------------------------------- | ----------- |
| `page`     | int    | Page number                              | 1           |
| `limit`    | int    | Items per page                           | 10          |
| `category` | string | Filter by category                       | —           |
| `type`     | string | `public` or `private`                    | —           |
| `search`   | string | Text search (3–200 chars)                | —           |
| `sort`     | string | `price`, `name`, `quantity`, `createdAt` | `createdAt` |
| `order`    | string | `asc` or `desc`                          | `asc`       |
| `minPrice` | number | Minimum price (0)                        | —           |
| `maxPrice` | number | Maximum price (10,000,000)               | —           |

---

## Validation & Error Handling

- **Joi-based validation** using a centralized `validate` middleware

- Validation errors return:

  - `VALIDATION_ERROR`
  - Field-level error messages

- **Duplicate keys**

  - Error code: `DUPLICATE_KEY`
  - HTTP Status: `409 Conflict`

- **Resource not found**

  - Error code: `NOT_FOUND`
  - HTTP Status: `404 Not Found`

- **Consistent error response structure** across all endpoints

---

## Rate Limiting

- Configured globally in `app.js`
- Example configuration:

```
rateLimiter(5, 30)
```

- Allows **5 requests per 30 seconds** (testing configuration; can be tuned for production)

---

## Caching Strategy

- Redis-backed caching for admin statistics
- Cache key: `stats:admin`
- Cache behavior:

  - Middleware checks cache before controller execution
  - Controller refreshes cache with a **5-minute TTL** when data is recalculated

---

## API Documentation

Postman documentation is available at:

```
https://documenter.getpostman.com/view/39265359/2sB3dVLmnY
```
