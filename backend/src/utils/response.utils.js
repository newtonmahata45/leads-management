function sendSuccess(res, data, status = 200, meta) {
  const response = { data };
  if (meta) {
    response.meta = meta;
  }
  return res.status(status).json(response);
}

export default { sendSuccess };
