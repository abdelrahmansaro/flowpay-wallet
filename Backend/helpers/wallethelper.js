const User = require("../models/User");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");

const generateAccountNumber = () => {
  return Math.floor(100000000000 + Math.random() * 900000000000).toString();
};

exports.getWalletOverview = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let account = await Account.findOne({ userId });

    if (!account) {
      account = await Account.create({
        userId,
        accountNumber: generateAccountNumber(),
        balance: 0,
      });
    }

    return res.json({
      message: "Wallet overview fetched successfully",
      profile: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
      },
      account: {
        id: account._id,
        accountNumber: account.accountNumber,
        balance: account.balance,
      },
    });
  } catch (error) {
    console.error("getWalletOverview error:", error);
    return res.status(500).json({
      message: "Failed to fetch wallet overview",
      error: error.message,
    });
  }
};

exports.getWalletBalance = async (req, res) => {
  try {
    const userId = req.user._id;

    const account = await Account.findOne({ userId });

    if (!account) {
      return res.status(404).json({ message: "Wallet account not found" });
    }

    return res.json({
      message: "Wallet balance fetched successfully",
      balance: account.balance,
      accountNumber: account.accountNumber,
    });
  } catch (error) {
    console.error("getWalletBalance error:", error);
    return res.status(500).json({
      message: "Failed to fetch wallet balance",
      error: error.message,
    });
  }
};

exports.getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "20", 10);
    const skip = (page - 1) * limit;

    const filter = {
      $or: [{ senderId: userId }, { receiverId: userId }],
    };

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(filter),
    ]);

    return res.json({
      message: "Transaction history fetched successfully",
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      transactions,
    });
  } catch (error) {
    console.error("getTransactionHistory error:", error);
    return res.status(500).json({
      message: "Failed to fetch transaction history",
      error: error.message,
    });
  }
};