require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const quoteRoutes = require("./routes/quotes");
const contactRoutes = require("./routes/contact");

const app = express();

// --- Middleware ---
app.use(express.json());

// Only allow your frontend's domain(s) to call this API.
// Add your Vercel/Netlify domain + localhost for dev.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

// Prevent form spam: max 10 submissions per 15 min per IP
const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many requests. Please try again later." },
});
app.use("/api/quotes", quoteLimiter);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many requests. Please try again later." },
});
app.use("/api/contact", contactLimiter);

// --- Routes ---
app.get("/", (req, res) => res.json({ status: "JSS backend is running" }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/quotes", quoteRoutes);
app.use("/api/contact", contactRoutes);

// --- 404 handler ---
app.use((req, res) => res.status(404).json({ success: false, message: "Not found" }));

// --- Start server ---
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});