import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    type: { type: String, enum: ["user", "admin", "worker"], default: "user" },
    ProfielPic: { type: String, default: "" },
    OTP: { type: String , default: "" },
OTPExpires: { type: Date , default: ""},

    Address:{
        street: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        zip: { type: String, default: "" },
        PinCode: { type: String, default: "" },
    },
    profileSteps: { type:String, enum: ["notStarted", "inProgress", "completed"], default: "notStarted" },
   
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
