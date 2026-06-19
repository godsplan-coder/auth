import jwt from "jsonwebtoken";
import User from "../model/User.js";
export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];  
        const decoded = jwt.verify(token, process.env.JWT_SECRET);  
        req.user = await User.findById(decoded.id).select("-password");
        if(!req.user) {
          const err = new Error("User not found");
          err.statusCode = 404;
          return next(err);
        }

        next();
    } catch (error) {
      const err = new Error("Not authorized, token failed");
      err.statusCode = 401;
      return next(err);
    }
    }
    if (!token) {
        const err = new Error("Not authorized, no token");
        err.statusCode = 401;
        return next(err);
    }
};