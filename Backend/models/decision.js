const mongoose = require("mongoose");

const decisionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Decision title is required"],
      trim: true,
      minlength: 1
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    assumption: {
      type: String,
      required: [true, "Assumption is required"],
      trim: true,
      minlength: 1
    },

    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    impact: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

decisionSchema.index({ status: 1 });
decisionSchema.index({ impact: 1 });

module.exports = mongoose.model("Decision", decisionSchema);