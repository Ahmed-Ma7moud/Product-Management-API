const express = require("express");
const dotenv = require("dotenv");
const { connectDB } = require("./config/database");
const productRoutes = require("./routes/productRoutes");
const app = express();
dotenv.config();

// Connect to database
connectDB();
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello");
});
// Product routes
app.use("/api/products", productRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
