const {redisClient} = require("../config/redis");
const AppError = require("../utils/AppError");

const rateLimitMiddleware = (maxRequests, ttl) => {
  return async (req, res, next) => {
    try {
      if (!redisClient) {
        console.error("Redis client not initialized");
        return next();
      }
      const ip = req.ip;
      const requests = await redisClient.incr(ip);

      if (requests === 1) {
        await redisClient.expire(ip, ttl);
      }
      if (requests > maxRequests) {
        return next(
          new AppError(
            "Too many requests, please try again later.",
            429,
            "TOO_MANY_REQUESTS",
            `Exceeded ${maxRequests} requests in ${ttl} seconds`
          )
        );
      }
      next();
    } catch (error) {
      console.error("Rate limiting error:", error);
      next();
    }
  };
};

module.exports = rateLimitMiddleware;
