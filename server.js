const dotenv = require("dotenv").config();
const { connectDB } = require("./config/database");
const app = require("./app");

// Connect to database
connectDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
