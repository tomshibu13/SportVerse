const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const {
      full_name,
      fullName,
      email,
      password,
      phone,
      profile_image,
      ground_name,
      ground_image,
      categories,
      price_in_rupees,
    } = req.body;

    const nameToSave = full_name || fullName;

    if (!nameToSave || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide full_name, email, and password" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let role = req.body.role || "User";

    if (email.toLowerCase() === "tomshibu666@gmail.com") {
      role = "Admin";
    }

    const user = await User.create({
      full_name: nameToSave,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || null,
      role,
      profile_image: profile_image || null,
      platform_fee_paid: false,
      platform_fee_amount: 500,
    });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || "sportverse_jwt_secret",
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        _id: user._id,
        user_id: user._id,
        id: user._id,
        full_name: user.full_name,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profile_image: user.profile_image,
        ground_name: ground_name || null,
        ground_image: ground_image || null,
        categories: Array.isArray(categories) ? categories : [],
        price_in_rupees: price_in_rupees ? Number(price_in_rupees) : 0,
        platform_fee_paid: user.platform_fee_paid,
        platform_fee_amount: user.platform_fee_amount,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res
      .status(500)
      .json({ message: "Server error during registration", error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    // Auto seed/sync primary Admin user if logging in with Admin123
    if (
      email.toLowerCase() === "tomshibu666@gmail.com" &&
      (password === "Admin123" || password === "Admin@123")
    ) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      if (!user) {
        user = await User.create({
          full_name: "Super Admin",
          email: "tomshibu666@gmail.com",
          password: hashedPassword,
          role: "Admin",
          platform_fee_paid: true,
        });
      } else {
        user.password = hashedPassword;
        user.role = "Admin";
        await user.save();
      }
    } else {
      if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid email or password" });
      }
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || "sportverse_jwt_secret",
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        user_id: user._id,
        id: user._id,
        full_name: user.full_name,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profile_image: user.profile_image,
        platform_fee_paid: user.platform_fee_paid,
        platform_fee_amount: user.platform_fee_amount,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res
      .status(500)
      .json({ message: "Server error during login", error: error.message });
  }
};

// @desc    Pay Platform Fee for Ground Owner
// @route   POST /api/auth/pay-platform-fee
// @access  Private / Public with userId
exports.payPlatformFee = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { platform_fee_paid: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Platform fee paid successfully",
      success: true,
      user: {
        _id: user._id,
        user_id: user._id,
        id: user._id,
        full_name: user.full_name,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profile_image: user.profile_image,
        platform_fee_paid: user.platform_fee_paid,
        platform_fee_amount: user.platform_fee_amount,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Pay Platform Fee Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to process platform fee payment", error: error.message });
  }
};

// @desc    Get all registered users (Admin only)
// @route   GET /api/auth/users
// @access  Public / Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "-password").sort({ created_at: -1 });

    const formattedUsers = users.map((u) => ({
      _id: u._id,
      user_id: u._id,
      id: u._id,
      full_name: u.full_name,
      fullName: u.full_name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      profile_image: u.profile_image,
      platform_fee_paid: u.platform_fee_paid,
      platform_fee_amount: u.platform_fee_amount || 500,
      created_at: u.created_at,
    }));

    return res.status(200).json({
      success: true,
      count: formattedUsers.length,
      users: formattedUsers,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch users", error: error.message });
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/auth/users/:id/role
// @access  Public / Admin
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: false }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user: {
        _id: user._id,
        user_id: user._id,
        id: user._id,
        full_name: user.full_name,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update Role Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to update role", error: error.message });
  }
};

// @desc    Delete user account (Admin only)
// @route   DELETE /api/auth/users/:id
// @access  Public / Admin
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.email.toLowerCase() === "tomshibu666@gmail.com") {
      return res
        .status(400)
        .json({ message: "The primary Super Admin account cannot be deleted." });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete User Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to delete user", error: error.message });
  }
};