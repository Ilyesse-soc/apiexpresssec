export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const sendResponse = (res, statusCode, data) => {
  res.status(statusCode).json(data);
};

export const sendError = (res, statusCode, message) => {
  res.status(statusCode).json({ error: message });
};