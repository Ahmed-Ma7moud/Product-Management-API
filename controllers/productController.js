const mongoose = require("mongoose");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const {redisClient} = require("../config/redis");

const {
  serializeProduct,
  serializeProducts,
} = require("../utils/productSerialization");
const { buildPaginationFilter } = require("../utils/paginationFilter");
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    redisClient.del("stats:admin");
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: serializeProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

exports.getProducts = async (req, res, next) => {
  try {
    let filter = buildPaginationFilter(req.validatedQuery);
    const sort = {
      [req.validatedQuery.sort]: req.validatedQuery.order === "desc" ? -1 : 1,
    };
    if (req.userRole === "user") {
      filter.type = "public";
    }
    const skip = (req.validatedQuery.page - 1) * req.validatedQuery.limit;
    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(req.validatedQuery.limit);
    const totalItems = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / req.validatedQuery.limit);
    const hasNextPage = req.validatedQuery.page < totalPages;
    // we can make it req.validatedQuery.page > 1 && req.validatedQuery.page < totalPages tp handle empty pages scenario
    const hasPreviousPage = req.validatedQuery.page > 1;
    res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: serializeProducts(products),
      pagination: {
        currentPage: req.query.page,
        totalPages,
        totalItems,
        intemsPerPage: req.query.limit,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    let query = {};
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Product not found", 404, "NOT_FOUND"));
    }
    query._id = req.params.id;

    if (req.userRole === "user") {
      query.type = "public";
    }

    const product = await Product.findOne(query);
    if (!product) {
      const details = {
        resource: "Product",
        id: req.params.id,
      };
      return next(new AppError("Product not found", 404, "NOT_FOUND", details));
    }
    res.status(200).json({
      success: true,
      data: serializeProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Product not found", 404, "NOT_FOUND"));
    }

    if (Object.keys(req.body).length === 0) {
      return next(
        new AppError("No data provided for update", 400, "VALIDATION_ERROR")
      );
    }
    if (Object.keys(req.body).includes("sku")) {
      return next(
        new AppError("SKU cannot be updated", 400, "VALIDATION_ERROR")
      );
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      const details = {
        resource: "Product",
        id: req.params.id,
      };
      return next(new AppError("Product not found", 404, "NOT_FOUND", details));
    }
    redisClient.del("stats:admin");
    res.status(200).json({
      success: true,
      data: serializeProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Product not found", 404, "NOT_FOUND"));
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      const details = {
        resource: "Product",
        id: req.params.id,
      };
      return next(new AppError("Product not found", 404, "NOT_FOUND", details));
    }
    redisClient.del("stats:admin");
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
};

exports.getProductStats = async (req, res, next) => {
  try {
    const stats = await Product.aggregate([
      {
        $addFields: {
          priceNum: { $toDouble: "$price" },
          discountPriceNum: {
            $cond: [
              { $ifNull: ["$discountPrice", false] },
              { $toDouble: "$discountPrice" },
              { $toDouble: "$price" },
            ],
          },
        },
      },
      {
        $facet: {
          overall: [
            {
              $group: {
                _id: null,
                totalProducts: { $sum: 1 },
                totalInventoryValue: {
                  $sum: { $multiply: ["$priceNum", "$quantity"] },
                },
                totalDiscountedValue: {
                  $sum: { $multiply: ["$discountPriceNum", "$quantity"] },
                },
                averagePrice: { $avg: "$priceNum" },
                outOfStockCount: {
                  $sum: { $cond: [{ $eq: ["$quantity", 0] }, 1, 0] },
                },
              },
            },
          ],
          productsByCategory: [
            {
              $group: {
                _id: "$category",
                count: { $sum: 1 },
                totalValue: { $sum: { $multiply: ["$priceNum", "$quantity"] } },
              },
            },
            { $sort: { count: -1 } },
            {
              $project: {
                _id: 0,
                category: "$_id",
                count: 1,
                totalValue: { $round: ["$totalValue", 2] },
              },
            },
          ],
          productsByType: [
            {
              $group: {
                _id: "$type",
                count: { $sum: 1 },
                totalValue: { $sum: { $multiply: ["$priceNum", "$quantity"] } },
              },
            },
            {
              $project: {
                _id: 0,
                type: "$_id",
                count: 1,
                totalValue: { $round: ["$totalValue", 2] },
              },
            },
          ],
        },
      },
      {
        $project: {
          totalProducts: { $arrayElemAt: ["$overall.totalProducts", 0] },
          totalInventoryValue: {
            $round: [{ $arrayElemAt: ["$overall.totalInventoryValue", 0] }, 2],
          },
          totalDiscountedValue: {
            $round: [{ $arrayElemAt: ["$overall.totalDiscountedValue", 0] }, 2],
          },
          averagePrice: {
            $round: [{ $arrayElemAt: ["$overall.averagePrice", 0] }, 2],
          },
          outOfStockCount: { $arrayElemAt: ["$overall.outOfStockCount", 0] },
          productsByCategory: 1,
          productsByType: 1,
        },
      },
    ]);

    const result = stats[0] || {
      totalProducts: 0,
      totalInventoryValue: 0,
      totalDiscountedValue: 0,
      averagePrice: 0,
      outOfStockCount: 0,
      productsByCategory: [],
      productsByType: [],
    };

    redisClient.set("stats:admin", JSON.stringify(result) , 'EX', 300); 

    return res.status(200).json({
      success: true,
      message: "Statistics retrieved successfully",
      resource: "database",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
