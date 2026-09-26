const express = require("express");
const { createOrder, getPaymentConfig, verifyPayment } = require("../controller/paymentController");
const router = express.Router();

router.get("/config", getPaymentConfig);
router.post("/order",createOrder);
router.post("/verify",verifyPayment);

module.exports = router;
