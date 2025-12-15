const mongoose = require("mongoose");
const Product = require("../models/Product");
const {
  validateProduct,
  validateProductUpdate,
} = require("../validation/porductValidator");
const {
  serializeProduct,
  serializeProducts,
} = require("../utils/productSerialization");

exports.createProduct = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = validateProduct(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        errors: error.details,
      });
    }
    // Create new product
    const product = new Product(value);
    await product.save();
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: serializeProduct(product),
    });
  } catch (error) {
    if (error.errorResponse.code === 11000) {
      console.error("duplicate sku value", error.keyValue);
      // Return: 'The username is already taken.'
    }
    res.status(500).json({ error: "Server error" });
  }
};

exports.getProducts = async (req, res) => {
  try {
    let products;
    if (req.userRole === "user") {
      products = await Product.find({ type: "public" });
    } else {
      products = await Product.find().select("-__v");
    }
    res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: serializeProducts(products),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.getProductById = async (req, res) => {
  try {
    let query = {};
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: "Product not found" });
    }
    query._id = req.params.id;

    if (req.userRole === "user") {
      query.type = "public";
    }

    const product = await Product.findOne(query);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(200).json({
      success: true,
      data: serializeProduct(product),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        error: "At least one field must be provided for update",
      });
    }
    if (Object.keys(req.body).includes("sku")) {
      return res.status(400).json({
        error: "SKU field is immutable and cannot be updated",
      });
    }
    const { error, value } = validateProductUpdate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const product = await Product.findByIdAndUpdate(req.params.id, value, {
      new: true,
    });
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.status(200).json({
      success: true,
      data: serializeProduct(product),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: "Product not found" });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.getProductStats = async (req, res) => {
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

    return res.status(200).json({
      success: true,
      message: "Statistics retrieved successfully",
      data: result,
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};
