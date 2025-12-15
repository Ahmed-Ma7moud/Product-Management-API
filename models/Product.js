const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      maxlength: 50,
      minlength: 3,
      match: /^[a-zA-Z0-9_\-]+$/,
      immutable: true,
    },
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
      default: "",
    },
    category: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 100,
    },
    type: {
      type: String,
      required: true,
      enum: ["public", "private"],
      default: "public",
    },
    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      min: 0.01,
      max: 1000000,
      set: (v) => mongoose.Types.Decimal128.fromString(Number(v).toFixed(2)),
    },
    discountPrice: {
      type: mongoose.Schema.Types.Decimal128,
      min: 0.01,
      max: 1000000,
      set: (v) => mongoose.Types.Decimal128.fromString(Number(v).toFixed(2)),
      default: null,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      max: Number.MAX_SAFE_INTEGER,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", productSchema);
