const dotenv = require("dotenv").config();
const { connectDB } = require("./config/database");
const app = require("./app");
const { initRedis } = require("./config/redis");

// Connect to database and redis, then start the server
const serverStart = async () => {
  await connectDB();
  await initRedis();
  app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
  });
};
serverStart();
