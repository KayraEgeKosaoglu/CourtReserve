function errorResponse(errors) {
  return { errors: Array.isArray(errors) ? errors : [errors] };
}

module.exports = {
  errorResponse
};
