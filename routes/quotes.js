const express = require("express");
const Quote = require("../models/Quote");
const { sendQuoteNotification } = require("../config/mailer");

const router = express.Router();

// POST /api/quotes — called by the RequestQuote.jsx form on final submit
router.post("/", async (req, res) => {
  try {
    const { business, services, budget, timeline, req: requirements, name, email, phone } = req.body;

    // Basic validation (mirrors the required fields in the frontend form)
    if (!business || !services?.length || !budget || !timeline || !name || !email || !phone) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const quote = await Quote.create({
      business,
      services,
      budget,
      timeline,
      req: requirements,
      name,
      email,
      phone,
    });

    // Don't let a slow/broken email provider fail the user's submission
    sendQuoteNotification(quote).catch((err) =>
      console.error("Email notification failed:", err.message)
    );

    return res.status(201).json({ success: true, id: quote._id });
  } catch (err) {
    console.error("Error creating quote:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
  }
});

// GET /api/quotes — simple admin list, protected by a static key for now
router.get("/", async (req, res) => {
  try {
    if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const quotes = await Quote.find().sort({ createdAt: -1 });
    return res.json({ success: true, quotes });
  } catch (err) {
    console.error("Error fetching quotes:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

module.exports = router;