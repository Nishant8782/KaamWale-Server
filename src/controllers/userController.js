import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";

export const registerUser = async (req, res) => {

  console.log("Request Body:", req.body); // Debugging line
  try {
    const { name, email, password, type, ProfielPic, Address, profileSteps } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      type,
      ProfielPic,
      Address,
      profileSteps,
    });

    // Generate JWT token
    const token = generateToken(user._id, user.type);

    // Return response without password
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        type: user.type,
        ProfielPic: user.ProfielPic,
        Address: user.Address,
        profileSteps: user.profileSteps,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate token
    const token = generateToken(user._id, user.type);

    // Send response without password
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        type: user.type,
        ProfielPic: user.ProfielPic,
        Address: user.Address,
        profileSteps: user.profileSteps,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  // Generate OTP (6 digits)
  const otp = crypto.randomInt(100000, 999999).toString();

  // Set OTP + expiry (5 min)
  user.OTP = otp;
  user.OTPExpires = Date.now() + 5 * 60 * 1000;
  await user.save();

  // Send OTP via email
  await sendEmail(email, "Your OTP for Password Reset", `Your OTP is: ${otp}. It expires in 5 minutes.`);

  res.status(200).json({ message: "OTP sent to your email" });
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  if (!user.OTP || user.OTP !== otp || user.OTPExpires < Date.now()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);

  // Clear OTP fields
  user.OTP = undefined;
  user.OTPExpires = undefined;

  await user.save();

  res.status(200).json({ message: "Password reset successfully" });
};

export const updateUserProfile = async (req, res) => {
  console.log("Update Profile Request Body:", req.body); // Debugging line
  try {
    const { userId, name, Address, profileSteps } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Update fields
    if (name) user.name = name;
    if (profileSteps) user.profileSteps = profileSteps;

    // If Cloudinary uploaded a file
    if (req.file && req.file.path) {
      user.ProfielPic = req.file.path; // Cloudinary auto provides URL
    }

    // Update address
    if (Address) {
      user.Address = {
        ...user.Address,
        street: Address.street || user.Address.street,
        city: Address.city || user.Address.city,
        state: Address.state || user.Address.state,
        zip: Address.zip || user.Address.zip,
        PinCode: Address.PinCode || user.Address.PinCode,
      };
    }

    const updatedUser = await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        type: updatedUser.type,
        ProfielPic: updatedUser.ProfielPic,
        Address: updatedUser.Address,
        profileSteps: updatedUser.profileSteps,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: error.message });
  }
};
