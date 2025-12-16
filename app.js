const express = require("express");
const productRoutes = require("./routes/productRoutes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// Global middlewares
app.use(express.json());

// Home page
app.get("/", (req, res) => {
  res.send("Hello, this is the Product Management API!");
});

// Routes
app.use("/api/products", productRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;