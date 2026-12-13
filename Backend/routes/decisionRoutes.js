const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Decision = require("../models/decision");

const VALID_IMPACTS = ["Low", "Medium", "High"];
const VALID_STATUSES = ["Pending", "Verified", "Rejected"];

// Guard: reject missing / non-object bodies (e.g. no JSON sent) with 400
// instead of throwing a TypeError on destructuring.
function body(req, res, next) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Request body is required." });
  }
  next();
}

// Shared validation for POST/PUT: required title and assumption (non-empty
// after trim), confidence a finite number 0-100, impact in enum when given.
function validateDecision(body) {
  const { title, assumption, confidence, impact } = body || {};
  if (typeof title !== "string" || !title.trim()) {
    return "Enter a title, assumption, and confidence between 0 and 100.";
  }
  if (typeof assumption !== "string" || !assumption.trim()) {
    return "Enter a title, assumption, and confidence between 0 and 100.";
  }
  if (
    confidence === undefined || confidence === null || confidence === "" ||
    !Number.isFinite(Number(confidence)) ||
    Number(confidence) < 0 || Number(confidence) > 100
  ) {
    return "Enter a title, assumption, and confidence between 0 and 100.";
  }
  if (impact !== undefined && !VALID_IMPACTS.includes(impact)) {
    return "Impact must be Low, Medium, or High.";
  }
  return null;
}

// Central error handling: details logged server-side, never leaked.
// CastError returns 400 "Invalid decision ID.".
// ValidationError returns 400 "Invalid decision data." and is logged.
// Anything else returns a generic 500 and is logged.
function handleError(error, res) {
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid decision ID." });
  }
  if (error.name === "ValidationError") {
    console.error(error);
    return res.status(400).json({ message: "Invalid decision data." });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error." });
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// CREATE a new decision
router.post("/", body, async (req, res) => {
  try {
    const { title, description, assumption, confidence, impact } = req.body;

    const validationError = validateDecision(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const decision = await Decision.create({
      title: title.trim(),
      description: typeof description === "string" ? description.trim() : "",
      assumption: assumption.trim(),
      confidence: Number(confidence),
      impact
    });

    res.status(201).json({
      message: "Decision created successfully",
      decision
    });
  } catch (error) {
    return handleError(error, res);
  }
});

// GET all decisions
router.get("/", async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = Math.max(parseInt(req.query.skip, 10) || 0, 0);
    const decisions = await Decision.find().sort({ createdAt: -1 }).limit(limit).skip(skip);
    res.status(200).json(decisions);
  } catch (error) {
    return handleError(error, res);
  }
});

// UPDATE decision status
router.patch("/:id/status", body, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid decision ID." });
    }

    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Invalid decision status."
      });
    }

    const decision = await Decision.findById(req.params.id);

    if (!decision) {
      return res.status(404).json({
        message: "Decision not found."
      });
    }

    decision.status = status;
    await decision.save();

    res.status(200).json({
      message: "Decision status updated successfully.",
      decision
    });
  } catch (error) {
    return handleError(error, res);
  }
});

// EDIT an existing decision
router.put("/:id", body, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid decision ID." });
    }

    const { title, description, assumption, confidence, impact } = req.body;

    const validationError = validateDecision(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const update = {
      title: title.trim(),
      description: typeof description === "string" ? description.trim() : "",
      assumption: assumption.trim(),
      confidence: Number(confidence)
    };

    if (impact !== undefined) {
      update.impact = impact;
    }

    const decision = await Decision.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

    if (!decision) {
      return res.status(404).json({
        message: "Decision not found."
      });
    }

    res.status(200).json({
      message: "Decision updated successfully.",
      decision
    });
  } catch (error) {
    return handleError(error, res);
  }
});

// DELETE a decision
router.delete("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid decision ID." });
    }

    const decision = await Decision.findByIdAndDelete(req.params.id);

    if (!decision) {
      return res.status(404).json({
        message: "Decision not found."
      });
    }

    res.status(200).json({
      message: "Decision deleted successfully.",
      decision
    });
  } catch (error) {
    return handleError(error, res);
  }
});

module.exports = router;