const { createClient } = require("redis");

const redisClient = createClient({url: process.env.REDIS_URL});
redisClient.on('error', err => console.log('Redis Client Error', err));
redisClient.on('ready', () => console.log('Redis Client Connected'));

const initRedis = async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error("Error connecting to Redis:", error);
  }
};

module.exports = { initRedis, redisClient };