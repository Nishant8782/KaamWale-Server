import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },

    username: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      index: true 
    },

    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true 
    },

    password: { type: String, required: true },

    role: { 
      type: String, 
      enum: ["user", "admin", "creator"], 
      default: "user" 
    },

    // Profile
    profilePic: { type: String, default: "" },
    coverPic: { type: String, default: "" },

    bio: { type: String, default: "" },
    website: { type: String, default: "" },

    gender: { type: String, enum: ["male", "female", "other"], default: "other" },

    // Followers System
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Track posts the user has already seen in their feed (to avoid repeat surface)
    seenPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],

    // Posts Count
    postsCount: { type: Number, default: 0 },

    // Account Status
    isVerified: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },

    // OTP
    otp: { type: String, default: "" },
    otpExpires: { type: Date, default: null },

    // Location
    address: {
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      pinCode: { type: String, default: "" },
    },

    // Profile Completion Steps
    profileSteps: {
      type: String,
      enum: ["notStarted", "inProgress", "completed"],
      default: "notStarted",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
