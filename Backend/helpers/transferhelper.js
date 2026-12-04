const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth"); // your JWT middleware
const { transferMoney } = require("../helpers/transferHelper");

router.post("/transfer", auth, transferMoney);

module.exports = router;

const User = require("../models/User");

// TRANSFER MONEY
exports.transferMoney = async (req, res) => {
  try {
    const { receiverEmail, amount } = req.body;
    const senderId = req.user.id; // Comes from JWT middleware

    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    // Find sender
    const sender = await User.findById(senderId);
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }

    // Check balance
    if (sender.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Find receiver
    const receiver = await User.findOne({ email: receiverEmail });
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Prevent sending to yourself
    if (receiver._id.toString() === sender._id.toString()) {
      return res.status(400).json({ message: "Cannot transfer to yourself" });
    }

    // Update balances
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    res.json({
      message: "Transfer successful",
      transferred: amount,
      to: receiverEmail,
      senderNewBalance: sender.balance
    });

  } catch (error) {
    res.status(500).json({ message: "Transfer failed", error: error.message });
  }
};
