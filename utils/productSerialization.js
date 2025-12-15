const serializeProduct = (product) => {
  const obj = product.toObject({ versionKey: false });
  return {
    id: obj._id.toString(),
    sku: obj.sku,
    name: obj.name,
    description: obj.description,
    category: obj.category,
    type: obj.type,
    price: obj.price != null ? parseFloat(obj.price.toString()) : undefined,
    discountPrice:
      obj.discountPrice != null
        ? parseFloat(obj.discountPrice.toString())
        : undefined,
    quantity: obj.quantity,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};
const serializeProducts = (products) => {
  let serialized = [];
  products.forEach((product) => {
    serialized.push(serializeProduct(product));
  });
  return serialized;
};

module.exports = { serializeProduct, serializeProducts };
