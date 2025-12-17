const express = require("express");
const productRoutes = require("./routes/productRoutes");
const errorHandler = require("./middlewares/errorHandler");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimiter = require("./middlewares/rateLimitMiddleware");
const app = express();

// Global middlewares
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimiter(5, 30)); // 5 requests per 30 seconds
// Home page
app.get("/", (req, res) => {
  res.send("Hello, this is the Product Management API!");
});

// Routes
app.use("/api/products", productRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;