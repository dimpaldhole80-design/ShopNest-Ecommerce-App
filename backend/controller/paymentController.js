const Razorpay = require("razorpay");
const crypto = require("crypto");
require("dotenv").config();

const hasRazorpayKeys = () =>
    Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const getPaymentConfig = (req, res) => {
    if (!hasRazorpayKeys()) {
        return res.status(503).json({
            message: "Razorpay keys are not configured yet",
        });
    }

    res.json({
        keyId: process.env.RAZORPAY_KEY_ID,
    });
};

const createOrder = async (req, res) => {
    try {
        if (!hasRazorpayKeys()) {
            return res.status(503).json({
                message: "Razorpay keys are not configured yet",
            });
        }

        const amount = Number(req.body.amount);

        if (!amount || amount <= 0) {
            return res.status(400).json({
                message: "Valid payment amount is required",
            });
        }

        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: Math.round(amount * 100), // Amount in paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await instance.orders.create(options);

        res.status(200).json({
            success: true,
            order,
        });
    } catch (error) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

const verifyPayment = async (req, res) => {
    try {
        if (!hasRazorpayKeys()) {
            return res.status(503).json({
                message: "Razorpay keys are not configured yet",
            });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            res.status(200).json({
                success: true,
                message: "Payment verified successfully",
            });
        } else {
            res.status(400).json({
                success: false,
                message: "Invalid signature",
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

module.exports = { createOrder, getPaymentConfig, verifyPayment };
