const express = require("express");
const Contact = require("../models/Contact");
const { sendContactNotification } = require("../config/mailer");

const router = express.Router();

// POST /api/contact — called by the Contact page form
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, company, subject, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const contact = await Contact.create({
      name,
      email,
      phone,
      company,
      subject: subject || "General Enquiry",
      message,
    });

    sendContactNotification(contact).catch((err) =>
      console.error("Email notification failed:", err.message)
    );

    return res.status(201).json({ success: true, id: contact._id });
  } catch (err) {
    console.error("Error creating contact:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
  }
});

// GET /api/contact — admin list, protected by admin key
router.get("/", async (req, res) => {
  try {
    if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const contacts = await Contact.find().sort({ createdAt: -1 });
    return res.json({ success: true, contacts });
  } catch (err) {
    console.error("Error fetching contacts:", err.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
});

module.exports = router;