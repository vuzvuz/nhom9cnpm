const feeSheetService = require("../services/feeSheetService");
const asyncHandler = require("../utils/asyncHandler");

exports.getByPeriod = asyncHandler(async (req, res) => {
  res.status(200).json(await feeSheetService.getByPeriod(req.params.period));
});

exports.preview = asyncHandler(async (req, res) => {
  const { period } = req.body ?? {};
  res.status(200).json(await feeSheetService.preview(period));
});

exports.generate = asyncHandler(async (req, res) => {
  const { period } = req.body ?? {};
  res.status(201).json(await feeSheetService.generate(period, req.session.user));
});
