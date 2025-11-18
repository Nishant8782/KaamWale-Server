import User from "../models/userModel.js";

// 🧩 Get All Users (Admin Only)
export const getAllUsers = async (req, res) => {
  try {
    // Check if logged-in user is admin
    if (req.user.type !== "admin") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    // Fetch all users except password and OTP
    const users = await User.find({}, "-password -OTP -OTPExpires");

    res.status(200).json({
      message: "All users fetched successfully",
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
