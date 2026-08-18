const express = require("express");
const Quote = require("../models/Quote");
const { sendQuoteNotification } = require("../config/mailer");

const router = express.Router();

// Small helper to avoid repeating the admin-key check on every route
function checkAdmin(req, res) {
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return false;
  }
  return true;
}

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
    if (!checkAdmin(req, res)) return;
    const quotes = await Quote.find().sort({ createdAt: -1 });
    return res.json({ success: true, quotes });
  } catch (err) {
    console.error("Error fetching quotes:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

// DELETE /api/quotes/:id — admin delete
router.delete("/:id", async (req, res) => {
  try {
    if (!checkAdmin(req, res)) return;

    const deleted = await Quote.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Quote not found." });
    }

    return res.json({ success: true, message: "Quote deleted successfully." });
  } catch (err) {
    console.error("Error deleting quote:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

// PATCH /api/quotes/:id/read — admin mark as read/contacted
router.patch("/:id/read", async (req, res) => {
  try {
    if (!checkAdmin(req, res)) return;

    const updated = await Quote.findByIdAndUpdate(
      req.params.id,
      { status: "contacted" },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Quote not found." });
    }

    return res.json({ success: true, quote: updated });
  } catch (err) {
    console.error("Error updating quote:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

module.exports = router;