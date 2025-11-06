export const paginate = async (model, filter = {}, options = {}) => {
  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    populate = []
  } = options;

  const skip = (page - 1) * limit;
  
  const [data, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate(populate),
    model.countDocuments(filter)
  ]);

  return {
    page,
    limit,
    total,
    data
  };
};