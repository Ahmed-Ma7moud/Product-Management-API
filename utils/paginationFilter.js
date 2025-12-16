exports.buildPaginationFilter = (query) => {
  const filter = {};
    if (query.category) {
        filter.category = query.category;
    }
    if (query.type) {
        filter.type = query.type;
    }
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: "i" } },
            { description: { $regex: query.search, $options: "i" } }
        ];
    }
    if( query.minPrice && query.maxPrice) {
        filter.price = { $gte: query.minPrice, $lte: query.maxPrice };
    } else if (query.minPrice) {
        filter.price = { $gte: query.minPrice };
    } else if (query.maxPrice) {
        filter.price = { $lte: query.maxPrice };
    }
    return filter;
};