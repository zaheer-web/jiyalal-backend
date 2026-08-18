require("dotenv").config();

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const quoteRoutes = require("./routes/quotes");
const contactRoutes = require("./routes/contact");

const app = express();

// ===============================
// CORS
// ===============================

// const allowedOrigins = (
//   process.env.ALLOWED_ORIGINS ||
//   "http://localhost:5173,http://localhost:8080"
// )
//   .split(",")
//   .map((o) => o.trim())
//   .filter(Boolean);

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-admin-key"],
  })
);

// ===============================
// BODY PARSER
// ===============================

app.use(express.json());

// ===============================
// RATE LIMIT
// ===============================

const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api/quotes", quoteLimiter);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api/contact", contactLimiter);

// ===============================
// ROUTES
// ===============================

app.get("/", (req, res) => {
  res.json({
    status: "JSS backend is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

app.use("/api/quotes", quoteRoutes);
app.use("/api/contact", contactRoutes);

// ===============================
// 404
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Not found",
  });
});

// ===============================
// SERVER
// ===============================

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});