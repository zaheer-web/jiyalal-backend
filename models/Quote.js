const mongoose = require("mongoose");

const QuoteSchema = new mongoose.Schema(
  {
    business: {
      type: String,
      required: true,
      trim: true,
    },
    services: {
      type: [String], // array of service slugs, e.g. ["housekeeping", "security"]
      required: true,
      validate: (arr) => Array.isArray(arr) && arr.length > 0,
    },
    budget: {
      type: String,
      required: true,
    },
    timeline: {
      type: String,
      required: true,
    },
    req: {
      type: String, // free-text requirements
      default: "",
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true } // adds createdAt, updatedAt automatically
);

module.exports = mongoose.model("Quote", QuoteSchema);