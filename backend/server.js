
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const costRoutes = require("./routes/costRoutes");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/costs", costRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to CloudCost AI Backend!");
});

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CloudCost AI Backend is running!",
    status: "Healthy",
  });
});

// Start server after MongoDB connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`CloudCost AI server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
