
const mongoose = require("mongoose");

const costSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "USD",
    },

    region: {
      type: String,
      default: "ap-south-1",
    },

    usageDate: {
      type: Date,
      default: Date.now,
    },

    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Cost = mongoose.model("Cost", costSchema);

module.exports = Cost;
