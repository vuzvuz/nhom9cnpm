const chargeService = require("../services/chargeService");
const asyncHandler = require("../utils/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  const { period, q, status } = req.query;
  res.status(200).json(await chargeService.list({ period, q, status }));
});

exports.collect = asyncHandler(async (req, res) => {
  res.status(201).json(await chargeService.collect(req.params.id, req.body, req.session.user));
});
