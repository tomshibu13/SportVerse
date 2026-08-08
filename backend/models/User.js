const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      default: "User",
    },

    phone: {
      type: String,
      default: null,
    },

    profile_image: {
      type: String,
      default: null,
    },

    platform_fee_paid: {
      type: Boolean,
      default: false,
    },

    platform_fee_amount: {
      type: Number,
      default: 500,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  }
);

module.exports = mongoose.model("User", userSchema);