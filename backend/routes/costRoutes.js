
const express = require("express");
const router = express.Router();
const Cost = require("../models/Cost");
const multer = require("multer");
const csv = require("csv-parser");
const { Readable } = require("stream");
const { spawn } = require("child_process");
const path = require("path");

// GET: Dashboard cost summary
router.get("/summary", async (req, res) => {
  try {
    const totalRecords = await Cost.countDocuments();

    const summary = await Cost.aggregate([
      {
        $group: {
          _id: null,
          totalSpend: { $sum: "$amount" },
        },
      },
    ]);

    const serviceBreakdown = await Cost.aggregate([
      {
        $group: {
          _id: "$serviceName",
          totalAmount: { $sum: "$amount" },
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      totalRecords,
      totalSpend: summary.length > 0 ? summary[0].totalSpend : 0,
      serviceBreakdown,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET: Monthly spending grouped by cloud service
router.get("/monthly-by-service", async (req, res) => {
  try {
    const monthlyServiceCosts = await Cost.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$usageDate" },
            month: { $month: "$usageDate" },
            serviceName: "$serviceName",
          },
          totalCost: { $sum: "$amount" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          monthNumber: "$_id.month",
          serviceName: "$_id.serviceName",
          cost: "$totalCost",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: monthlyServiceCosts.length,
      data: monthlyServiceCosts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// GET: AI-powered cloud cost prediction
router.get("/predict", async (req, res) => {
  try {
    // Get monthly spending from MongoDB
    const monthlySpending = await Cost.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$usageDate" },
            month: { $month: "$usageDate" },
          },
          totalCost: { $sum: "$amount" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          monthNumber: "$_id.month",
          cost: "$totalCost",
        },
      },
    ]);

    if (monthlySpending.length < 3) {
      return res.status(400).json({
        success: false,
        message: "At least 3 months of cost data are required.",
      });
    }

    // Find Python and ML script paths
    const projectRoot = path.resolve(__dirname, "../../");

    const pythonPath = path.join(
      projectRoot,
      "ml-env",
      "Scripts",
      "python.exe"
    );

    const scriptPath = path.join(
      projectRoot,
      "ml",
      "predict_from_data.py"
    );

    // Start Python ML process
    const python = spawn(pythonPath, [scriptPath]);

    let output = "";
    let errorOutput = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    python.on("error", (error) => {
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Could not start Python ML process.",
          error: error.message,
        });
      }
    });

    python.on("close", (code) => {
      if (code !== 0) {
        return res.status(500).json({
          success: false,
          message: "ML prediction failed.",
          error: errorOutput || output,
        });
      }

      try {
        const result = JSON.parse(output);

        if (!result.success) {
          return res.status(500).json(result);
        }

        res.status(200).json(result);
      } catch (error) {
        res.status(500).json({
          success: false,
          message: "Invalid response from Python ML model.",
          error: error.message,
        });
      }
    });

    // Send MongoDB data to Python
    python.stdin.write(JSON.stringify(monthlySpending));
    python.stdin.end();

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// POST: Import cloud costs from CSV
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

router.post("/import-csv", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV file.",
      });
    }

    const rows = [];

    await new Promise((resolve, reject) => {
      Readable.from(req.file.buffer)
        .pipe(csv({ mapHeaders: ({ header }) => header.replace(/^\uFEFF/, "").trim() }))
        .on("data", (row) => rows.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "CSV file is empty.",
      });
    }

    const costs = rows.map((row) => ({
      serviceName: row.serviceName,
      amount: Number(row.amount),
      currency: row.currency || "USD",
      region: row.region || "ap-south-1",
      usageDate: row.usageDate,
      description: row.description || "",
    }));

    const invalidRows = costs.some(
      (item) =>
        !item.serviceName ||
        !Number.isFinite(item.amount) ||
        item.amount < 0 ||
        !item.usageDate ||
        Number.isNaN(Date.parse(item.usageDate))
    );

    if (invalidRows) {
      return res.status(400).json({
        success: false,
        message: "CSV contains invalid data.",
      });
    }

    const newCosts = [];
let skippedRecords = 0;
const seenRecords = new Set();

for (const item of costs) {
  const usageDate = new Date(item.usageDate);

  const key = JSON.stringify({
    serviceName: item.serviceName,
    amount: item.amount,
    currency: item.currency,
    region: item.region,
    usageDate: usageDate.toISOString(),
    description: item.description,
  });

  if (seenRecords.has(key)) {
    skippedRecords++;
    continue;
  }

  seenRecords.add(key);

  const existing = await Cost.findOne({
    serviceName: item.serviceName,
    amount: item.amount,
    currency: item.currency,
    region: item.region,
    usageDate: usageDate,
    description: item.description,
  });

  if (existing) {
    skippedRecords++;
    continue;
  }

  newCosts.push(item);
}

const savedCosts =
  newCosts.length > 0 ? await Cost.insertMany(newCosts) : [];

res.status(200).json({
  success: true,
  message: "CSV import completed!",
  importedRecords: savedCosts.length,
  skippedRecords: skippedRecords,
});
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET: Fetch all cost records
router.get("/", async (req, res) => {
  try {
    const costs = await Cost.find().sort({ usageDate: -1 });

    res.status(200).json({
      success: true,
      count: costs.length,
      data: costs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST: Add a new cost record
router.post("/", async (req, res) => {
  try {
    const { serviceName, amount, currency, region, usageDate, description } = req.body;

    if (!serviceName || amount === undefined || amount === null) {
      return res.status(400).json({
        success: false,
        message: "serviceName and amount are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid non-negative number",
      });
    }

    const newCost = await Cost.create({
      serviceName,
      amount: Number(amount),
      currency,
      region,
      usageDate,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Cost record created successfully",
      data: newCost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// PUT: Update an existing cost record
router.put("/:id", async (req, res) => {
  try {
    const updatedCost = await Cost.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCost) {
      return res.status(404).json({
        success: false,
        message: "Cost record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Cost updated successfully",
      data: updatedCost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE: Remove a cost record
router.delete("/:id", async (req, res) => {
  try {
    const deletedCost = await Cost.findByIdAndDelete(req.params.id);

    if (!deletedCost) {
      return res.status(404).json({
        success: false,
        message: "Cost record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Cost deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
module.exports = router;
