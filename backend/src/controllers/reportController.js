const reportService = require("../services/reportService");
const asyncHandler = require("../utils/asyncHandler");

exports.fees = asyncHandler(async (req, res) => {
  res.status(200).json(await reportService.getFeesReport(req.query));
});

exports.debts = asyncHandler(async (req, res) => {
  res.status(200).json(await reportService.getDebtsReport(req.query));
});
