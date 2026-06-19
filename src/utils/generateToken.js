import jwt from "jsonwebtoken";
export const generateAccessToken = (id) => {
  return jwt.sign(
    {
      id,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
};
export const generateRefreshToken = (id) => {
  return jwt.sign(
    {
      id,
    },
    process.env.JWT_REFRESH_TOKEN, // Use JWT_REFRESH_TOKEN if available, otherwise fallback to JWT_SECRET
    { expiresIn: "7d" },
  );
};
