const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const {
    createOrder,
    getOrders,
    myOrders,
    updateOrder,
    deleteOrder
} = require("../controller/orderController");

const router = express.Router();

router.route("/")
    .post(protect, createOrder)
    .get(protect, admin, getOrders);

router.route("/myorders")
    .get(protect, myOrders);

router.route("/:id/status")
    .put(protect, admin, updateOrder)
    .delete(protect, admin, deleteOrder);

module.exports = router;