const express = require("express");
const {protect} = require("../middleware/authMiddleware");
const {admin} = require("../middleware/adminMiddleware");
const { createOrder, verifyPayment } = require("../controller/paymentController");
const {getAdminStats } = require("../controller/analyticsController");
const router = express.Router();

router.get("/", protect, admin, getAdminStats);

module.exports = router;