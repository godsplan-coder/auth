import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    refreshTokens: {
      type: [String],
      default: [],
    },
    avatar: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    }, // Store refresh tokens for the user
  },

  { timestamps: true },
);
const User = mongoose.model("User", userSchema);
export default User;
