const {redisClient} = require("../config/redis");

const cacheMiddleware = async (req, res, next) => {
  try {
    if (!redisClient) {
      console.error("Redis client not initialized");
      return next();
    }
    // constant cache key because only admin can access this route
    const cacheKey = "stats:admin"; 
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        success: true,
        message: "Statistics retrieved successfully",
        resource: "cache",
        data: JSON.parse(cachedData),
      });
    }
    next();
  } catch (error) {
    console.error("Cache middleware error:", error);
    next();
  }
};

module.exports = cacheMiddleware;
