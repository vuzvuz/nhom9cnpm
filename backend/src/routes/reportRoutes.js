const router = require("express").Router();
const controller = require("../controllers/reportController");

router.get("/fees", controller.fees);
router.get("/debts", controller.debts);

module.exports = router;
