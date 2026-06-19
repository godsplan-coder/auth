import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../model/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateToken.js";

export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      const error = new Error("All fields are required");
      error.statusCode = 400;
      return next(error);
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      const error = new Error("User already exists");
      error.statusCode = 400;
      return next(error);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    // FIX: Generate BOTH access and refresh tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      const error = new Error("Email and password are required");
      error.statusCode = 400;
      return next(error);
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    // Check if password is correct
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokens.push(refreshToken);
    await user.save();

    // Added refresh token cookie before the JSON response
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production with HTTPS
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Returned response without the explicit refreshToken string in JSON payload
    res.status(200).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    // Replaced body extraction with cookie extraction
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      const error = new Error("Refresh token is required");
      error.statusCode = 400;
      return next(error);
    }

    // FIX: Best practice is to use a separate secret for refresh tokens (JWT_REFRESH_SECRET)
    // Make sure your generateRefreshToken function signs it using this exact same secret!
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_TOKEN || process.env.JWT_SECRET,
    );

    // JWT payload usually uses 'id' or '_id'. Match what your generateRefreshToken function sets.
    const userId = decoded.id || decoded._id;
    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }

    if (!user.refreshTokens.includes(refreshToken)) {
      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      return next(error);
    }

    const newAccessToken = generateAccessToken(user._id);
    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    // Catch token expiration or verification errors explicitly
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      error.statusCode = 401;
      error.message = "Invalid or expired refresh token";
    }
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // Replaced body extraction with cookie extraction
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      const error = new Error("Refresh token is required");
      error.statusCode = 400;
      return next(error);
    }
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_TOKEN || process.env.JWT_SECRET,
    );
    const userId = decoded.id || decoded._id;
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }
    user.refreshTokens = user.refreshTokens.filter(
      (token) => token !== refreshToken,
    );
    await user.save();

    // Cleared the cookie from the client browser
    res.clearCookie("refreshToken");

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};
export const changePassword=async(req,res,next)=>{
  try{
    const {oldPassword,newPassword}=req.body;
     if (!oldPassword || !newPassword) {
      const error = new Error(
        "Old password and new password are required"
      );
      error.statusCode = 400;
      return next(error);
    }
    const user=await User.findById(req.user._id);
    if(!user){
      const error=new Error("User not found");
      error.statusCode=404;
      return next(error);
    }
    const isMatch=await bcrypt.compare(oldPassword,user.password);
    if(!isMatch){
      const error=new Error("Old password is incorrect");
      error.statusCode=401;
      return next(error);
    }
    const salt=await bcrypt.genSalt(10);
    const hashedPassword=await bcrypt.hash(newPassword,salt);
    user.password=hashedPassword;
    await user.save();
    res.status(200).json({
      success:true,
      message:"Password changed successfully",
    });

  }catch(error){
    next(error);
  }

}