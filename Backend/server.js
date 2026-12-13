
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const connectDB = require("./config/db");
const decisionRoutes = require("./routes/decisionRoutes");

const app = express();

// Security headers
app.use(helmet());

// Restrict frontend access
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || "http://localhost:5173"
  })
);

app.use(express.json());

// Decision API routes
app.use("/api/decisions", decisionRoutes);

// Test API route
app.get("/", (req, res) => {
  res.json({
    message: "TraceBack API is running successfully!"
  });
});

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
