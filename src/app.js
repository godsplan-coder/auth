import express from "express";
import cors from "cors";
import cookie from "cookie-parser";

import authRoutes from "./routes/authRouter.js";
import notesRoutes from "./routes/notesRouter.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import uploadRoutes from "./routes/uploadRouter.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookie());

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/upload", uploadRoutes);
// 404 handler
app.use((req, res, next) => {
  const error = new Error("Route Not Found");
  error.statusCode = 404;
  next(error);
});

// Error handler
app.use(errorMiddleware);

export default app;