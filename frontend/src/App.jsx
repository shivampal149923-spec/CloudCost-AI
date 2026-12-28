
import { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  getCosts,
  getCostSummary,
  addCost,
  getMonthlyCosts,
  updateCost,
  deleteCost,
  getAIPrediction
} from "./services/api";
import {
  Cloud, LayoutDashboard, BrainCircuit, ChartNoAxesCombined,
  ShieldAlert, Lightbulb, Server, Settings, DollarSign, Bell,
  Search, ArrowUpRight, ArrowDownRight, TrendingUp, Zap,
  Activity, Database, Cpu, HardDrive, Network, CalendarDays,
  RefreshCw, CheckCircle2, AlertTriangle, Clock3, Sparkles,
  ExternalLink, Gauge, Wallet, BarChart3, PieChart, Target,
  ShieldCheck, Menu, X
} from "lucide-react";
import SettingsPage from "./components/Settings";

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, LineChart, Line, PieChart as RePieChart,
  Pie, Cell, AreaChart, Area
} from "recharts";

import "./App.css";
import CSVImport from "./components/CSVImport";

const spendingData = [
  { month: "Jan", cost: 4200, previous: 3900 },
  { month: "Feb", cost: 5800, previous: 4500 },
  { month: "Mar", cost: 3600, previous: 4100 },
  { month: "Apr", cost: 6500, previous: 5200 },
  { month: "May", cost: 4900, previous: 4700 },
  { month: "Jun", cost: 7800, previous: 6100 },
  { month: "Jul", cost: 6200, previous: 5700 }
];

const serviceData = [
  { name: "EC2", cost: 4800, color: "#8b5cf6" },
  { name: "S3", cost: 2100, color: "#06b6d4" },
  { name: "RDS", cost: 1800, color: "#f59e0b" },
  { name: "Lambda", cost: 950, color: "#10b981" },
  { name: "Other", cost: 2800, color: "#64748b" }
];

const navItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Cost Management", icon: ChartNoAxesCombined },
  { name: "Cost Analytics", icon: ChartNoAxesCombined },
  { name: "AI Predictions", icon: BrainCircuit },
  { name: "Anomaly Detection", icon: ShieldAlert },
  { name: "Recommendations", icon: Lightbulb },
  { name: "AWS Resources", icon: Server }
];

const predictions = [
  { month: "Aug", actual: 6200, predicted: 6800 },
  { month: "Sep", actual: null, predicted: 7200 },
  { month: "Oct", actual: null, predicted: 7600 },
  { month: "Nov", actual: null, predicted: 8100 },
  { month: "Dec", actual: null, predicted: 8500 }
];

function CostManagement({ costs, loading, onUpdateCost, onDeleteCost }) {
  const [editingCost, setEditingCost] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleEdit = (cost) => {
    setEditingCost({
      ...cost,
      amount: cost.amount,
      usageDate: cost.usageDate
        ? new Date(cost.usageDate).toISOString().split("T")[0]
        : "",
    });
  };

  const handleSave = async () => {
    if (!editingCost.serviceName || editingCost.amount === "") {
      alert("Please enter service name and amount.");
      return;
    }

    setSaving(true);

    try {
      const result = await onUpdateCost(editingCost._id, {
        serviceName: editingCost.serviceName,
        amount: Number(editingCost.amount),
        currency: editingCost.currency,
        region: editingCost.region,
        usageDate: editingCost.usageDate,
        description: editingCost.description,
      });

      if (result.success) {
        alert("Cost updated successfully!");
        setEditingCost(null);
      } else {
        alert(result.message || "Unable to update cost.");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Error updating cost.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const result = await onDeleteCost(id);
      if (result?.success) {
        alert("Cost deleted successfully!");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Error deleting cost.");
    }
  };

  const handleExportCSV = () => {
    console.log("Export CSV button clicked!");

    if (!costs || costs.length === 0) {
      alert("No cost records available to export.");
      return;
    }

    const headers = [
      "Service Name",
      "Amount",
      "Currency",
      "Region",
      "Usage Date",
      "Description"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = costs.map((cost) => [
      cost.serviceName,
      cost.amount,
      cost.currency,
      cost.region,
      cost.usageDate
        ? new Date(cost.usageDate).toISOString().split("T")[0]
        : "",
      cost.description
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `CloudCost-Report-${new Date().toISOString().split("T")[0]}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("CSV report downloaded successfully!");
  };

const handleExportPDF = () => {
  if (!costs || costs.length === 0) {
    alert("No cost records available to export.");
    return;
  }

  const doc = new jsPDF();

  const totalSpend = costs.reduce(
    (total, cost) => total + Number(cost.amount || 0),
    0
  );

  // Report Header
  doc.setFillColor(35, 45, 75);
  doc.rect(0, 0, 210, 42, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("CloudCost AI", 14, 18);

  doc.setFontSize(13);
  doc.setFont("helvetica", "normal");
  doc.text("Cloud Cost Management Report", 14, 29);

  // Report Details
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(10);
  doc.text(
    `Generated Date: ${new Date().toLocaleDateString()}`,
    14,
    53
  );
  doc.text(`Total Records: ${costs.length}`, 14, 61);

  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.text(
    `Total Spending: $${totalSpend.toFixed(2)}`,
    14,
    74
  );

  // Cost Records Table
  autoTable(doc, {
    startY: 84,
    head: [[
      "Service",
      "Amount",
      "Currency",
      "Region",
      "Usage Date"
    ]],

    body: costs.map((cost) => [
      cost.serviceName || "N/A",
      Number(cost.amount || 0).toFixed(2),
      cost.currency || "USD",
      cost.region || "N/A",
      cost.usageDate
        ? new Date(cost.usageDate).toLocaleDateString()
        : "N/A"
    ]),

    theme: "striped",

    headStyles: {
      fillColor: [35, 45, 75],
      textColor: [255, 255, 255],
      fontStyle: "bold"
    },

    alternateRowStyles: {
      fillColor: [240, 244, 250]
    },

    styles: {
      fontSize: 9,
      cellPadding: 4,
      overflow: "linebreak"
    },

    margin: {
      left: 14,
      right: 14,
      bottom: 20
    }
  });

  // Page Numbers
  const pageCount = doc.internal.getNumberOfPages();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);

    doc.text(
      `CloudCost AI | Page ${i} of ${pageCount}`,
      14,
      doc.internal.pageSize.height - 10
    );
  }

  // Download PDF
  doc.save(
    `CloudCost-Professional-Report-${new Date()
      .toISOString()
      .split("T")[0]}.pdf`
  );

  alert("Professional PDF report downloaded successfully!");
};


  return (
    <section className="content-section">
      <div className="panel">
        <PanelTitle
          title="Cost Management"
          subtitle="View, edit and delete your cloud cost records."
        />
        <button
  onClick={handleExportCSV}
  disabled={loading || !costs || costs.length === 0}
>
  Export CSV
</button>
<button
  onClick={handleExportPDF}
  disabled={loading || !costs || costs.length === 0}
>
  Export PDF
</button>

        {loading ? (
          <p>Loading cost records...</p>
        ) : costs.length === 0 ? (
          <p>No cost records found. Add a cost from the Overview page.</p>
        ) : (
          <div className="cost-management-list">
            {costs.map((cost) => (
              <div className="cost-management-item" key={cost._id}>
                <div>
                  <h3>{cost.serviceName}</h3>
                  <p>{cost.region} · {cost.currency}</p>
                  <strong>
                    {cost.currency} {Number(cost.amount).toFixed(2)}
                  </strong>
                </div>

                <div className="cost-management-actions">
                  <button onClick={() => handleEdit(cost)}>Edit</button>
                  <button onClick={() => handleDelete(cost._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingCost && (
        <div className="panel edit-cost-panel">
          <PanelTitle
            title="Edit Cost Record"
            subtitle="Update the selected cloud cost."
          />

          <label>Service Name</label>
          <input
            value={editingCost.serviceName}
            onChange={(e) =>
              setEditingCost({ ...editingCost, serviceName: e.target.value })
            }
          />

          <label>Amount</label>
          <input
            type="number"
            value={editingCost.amount}
            onChange={(e) =>
              setEditingCost({ ...editingCost, amount: e.target.value })
            }
          />

          <label>Currency</label>
          <input
            value={editingCost.currency || ""}
            onChange={(e) =>
              setEditingCost({ ...editingCost, currency: e.target.value })
            }
          />

          <label>Region</label>
          <input
            value={editingCost.region || ""}
            onChange={(e) =>
              setEditingCost({ ...editingCost, region: e.target.value })
            }
          />

          <label>Usage Date</label>
          <input
            type="date"
            value={editingCost.usageDate || ""}
            onChange={(e) =>
              setEditingCost({ ...editingCost, usageDate: e.target.value })
            }
          />

          <label>Description</label>
          <textarea
            value={editingCost.description || ""}
            onChange={(e) =>
              setEditingCost({ ...editingCost, description: e.target.value })
            }
          />

          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>

          <button onClick={() => setEditingCost(null)} disabled={saving}>
            Cancel
          </button>
        </div>
      )}
    </section>
  );
}

function MetricCard({ icon: Icon, label, value, change, positive, note }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <div className="metric-icon"><Icon size={20} /></div>
        <span className={positive ? "change positive" : "change negative"}>
          {positive ? <ArrowDownRight size={15} /> : <ArrowUpRight size={15} />}
          {change}
        </span>
      </div>
      <p>{label}</p>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  );
}

function PanelTitle({ title, subtitle, action }) {
  return (
    <div className="panel-title">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {action && <span className="panel-action">{action}</span>}
    </div>
  );
}

function Overview({
  
  costSummary,
  loadingCosts,
  recentCosts,
  loadingRecentCosts,
  monthlyCosts,
  loadingMonthlyCosts,
  onAddCost,
}) {
  const serviceColors = [
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#10b981",
  "#64748b",
];
const [showAddCost, setShowAddCost] = useState(false);
// Monthly budget settings
const [monthlyBudget, setMonthlyBudget] = useState(() => {
  const savedBudget = localStorage.getItem("cloudMonthlyBudget");
  return savedBudget ? Number(savedBudget) : 15000;
});
useEffect(() => {
  localStorage.setItem("cloudMonthlyBudget", monthlyBudget);
}, [monthlyBudget]);

// Calculate current month's USD spending
const currentDate = new Date();

const currentMonthSpend = recentCosts
  .filter((cost) => {
    const date = new Date(cost.usageDate);

    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear() &&
      (cost.currency || "USD") === "USD"
    );
  })
  .reduce((total, cost) => total + Number(cost.amount || 0), 0);

const budgetPercentage =
  monthlyBudget > 0
    ? (currentMonthSpend / monthlyBudget) * 100
    : 0;

const remainingBudget = monthlyBudget - currentMonthSpend;
const budgetAlert =
  budgetPercentage >= 100
    ? "exceeded"
    : budgetPercentage >= 80
    ? "warning"
    : "safe";
    const budgetRecommendation =
  budgetAlert === "exceeded"
    ? "Your cloud budget has been exceeded. Review high-cost services and remove unused resources immediately."
    : budgetAlert === "warning"
    ? "Your cloud spending is approaching the budget limit. Optimize compute and storage resources to control costs."
    : "Your cloud spending is healthy. Continue monitoring resource usage to maintain your budget.";

const [formData, setFormData] = useState({
  serviceName: "",
  amount: "",
  currency: "USD",
  region: "ap-south-1",
  usageDate: new Date().toISOString().split("T")[0],
  description: "",
});

const [savingCost, setSavingCost] = useState(false);
const handleSubmitCost = async (e) => {
  e.preventDefault();

  if (!formData.serviceName || !formData.amount) {
    alert("Please enter service name and amount.");
    return;
  }

  try {
    setSavingCost(true);

    const result = await onAddCost({
      ...formData,
      amount: Number(formData.amount),
    });

    if (result.success) {
      alert("Cloud cost added successfully!");

      setFormData({
        serviceName: "",
        amount: "",
        currency: "USD",
        region: "ap-south-1",
        usageDate: new Date().toISOString().split("T")[0],
        description: "",
      });

      setShowAddCost(false);
    }
  } catch (error) {
    console.error("Add cost error:", error);
    alert(error.response?.data?.message || "Failed to add cloud cost.");
  } finally {
    setSavingCost(false);
  }
};

const liveServiceData = (costSummary.serviceBreakdown || []).map(
  (item, index) => ({
    name: item._id,
    cost: item.totalAmount,
    color: serviceColors[index % serviceColors.length],
  })
);
  return (
    <>
    <section className="add-cost-section">
  <div className="add-cost-header">
    <div>
      <h2>Add Cloud Cost</h2>
      <p>Record a new cloud expense in your database.</p>
    </div>

    <button
      className="add-cost-btn"
      onClick={() => setShowAddCost(!showAddCost)}
    >
      {showAddCost ? "Close Form" : "+ Add New Cost"}
    </button>
  </div>

  {showAddCost && (
    <form className="add-cost-form" onSubmit={handleSubmitCost}>
      <input
        type="text"
        placeholder="AWS Service Name (e.g. Amazon EC2)"
        value={formData.serviceName}
        onChange={(e) =>
          setFormData({ ...formData, serviceName: e.target.value })
        }
        required
      />

      <input
        type="number"
        placeholder="Amount"
        min="0"
        step="0.01"
        value={formData.amount}
        onChange={(e) =>
          setFormData({ ...formData, amount: e.target.value })
        }
        required
      />

      <select
        value={formData.currency}
        onChange={(e) =>
          setFormData({ ...formData, currency: e.target.value })
        }
      >
        <option value="USD">USD</option>
        <option value="INR">INR</option>
      </select>

      <input
        type="text"
        placeholder="AWS Region"
        value={formData.region}
        onChange={(e) =>
          setFormData({ ...formData, region: e.target.value })
        }
      />

      <input
        type="date"
        value={formData.usageDate}
        onChange={(e) =>
          setFormData({ ...formData, usageDate: e.target.value })
        }
        required
      />

      <textarea
        placeholder="Description (optional)"
        value={formData.description}
        onChange={(e) =>
          setFormData({ ...formData, description: e.target.value })
        }
      />

      <button type="submit" disabled={savingCost}>
        {savingCost ? "Saving..." : "Save Cloud Cost"}
      </button>
    </form>
  )}
</section>
<section className="panel">
  <h3>Monthly Budget Settings</h3>
  <p>Set your monthly cloud spending limit.</p>

  <div style={{ display: "flex", gap: "12px", marginTop: "15px" }}>
    <input
      type="number"
      min="1"
      value={monthlyBudget}
      onChange={(e) => {
        const value = Number(e.target.value);
        if (value >= 0) setMonthlyBudget(value);
      }}
      placeholder="Enter monthly budget"
    />
    <strong style={{ alignSelf: "center" }}>USD</strong>
  </div>

  <p style={{ marginTop: "12px" }}>
    Current Month Spending: ${currentMonthSpend.toFixed(2)}
  </p>

  <p>
    Remaining Budget: ${remainingBudget.toFixed(2)}
  </p>

  <p>
    Budget Utilization: {budgetPercentage.toFixed(1)}%
  </p>
</section>
<section
  className="panel"
  style={{
    marginBottom: "20px",
    borderLeft:
      budgetAlert === "exceeded"
        ? "4px solid #ef4444"
        : budgetAlert === "warning"
        ? "4px solid #f59e0b"
        : "4px solid #10b981",
  }}
>
  <h3>
    {budgetAlert === "exceeded"
      ? "Budget Exceeded!"
      : budgetAlert === "warning"
      ? "Budget Warning!"
      : "Budget Status: Safe"}
  </h3>
  <span
  style={{
    display: "inline-block",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    color: "#ffffff",
    background:
      budgetAlert === "exceeded"
        ? "#ef4444"
        : budgetAlert === "warning"
        ? "#f59e0b"
        : "#10b981",
  }}
>
  {budgetAlert === "exceeded"
    ? "EXCEEDED"
    : budgetAlert === "warning"
    ? "WARNING"
    : "HEALTHY"}
</span>

  <p>
    {budgetAlert === "exceeded"
      ? "Your monthly cloud spending has exceeded the set budget."
      : budgetAlert === "warning"
      ? "You have used 80% or more of your monthly cloud budget."
      : "Your cloud spending is within the safe budget limit."}
  </p>
  <div style={{ marginTop: "20px" }}>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "8px",
    }}
  >
    <strong>Budget Utilization</strong>
    <strong>{budgetPercentage.toFixed(1)}%</strong>
  </div>

  <div
    style={{
      width: "100%",
      height: "12px",
      background: "#334155",
      borderRadius: "10px",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        width: `${Math.min(budgetPercentage, 100)}%`,
        height: "100%",
        background:
          budgetAlert === "exceeded"
            ? "#ef4444"
            : budgetAlert === "warning"
            ? "#f59e0b"
            : "#10b981",
        borderRadius: "10px",
        transition: "width 0.3s ease",
      }}
    />
  </div>
</div>
<div
  style={{
    marginTop: "20px",
    padding: "15px",
    borderRadius: "10px",
    background: "rgba(139, 92, 246, 0.10)",
  }}
>
  <h3>AI Budget Recommendation</h3>
  <p>{budgetRecommendation}</p>
</div>
</section>
      <section className="welcome">
        <div>
          <span className="eyebrow"><Sparkles size={14} /> AI POWERED CLOUD INTELLIGENCE</span>
          <h2>Welcome to CloudCost AI 👋</h2>
          <p>Manage cloud expenses, predict future costs and discover intelligent savings opportunities.</p>
        </div>
        <div className="welcome-art"><Cloud size={76} /></div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Spending Overview</h2>
          <p>Monitor your cloud financial performance</p>
        </div>
        <span className="date-label"><CalendarDays size={15} /> Last 7 months</span>
      </div>

      <section className="metric-grid">
        <MetricCard
  icon={DollarSign}
  label="Total Cloud Spending"
  value={
    loadingCosts
      ? "Loading..."
      : `$${costSummary.totalSpend.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
  }
  change={`${costSummary.totalRecords} records`}
  positive={true}
  note="Fetched from MongoDB"
 />
        <MetricCard icon={Wallet} label="Monthly Budget" value="$15,000" change="82.5%" positive={true} note="Budget utilization" />
        <MetricCard icon={TrendingUp} label="Predicted Cost" value="$14,200" change="8.2%" positive={false} note="Estimated next month" />
        <MetricCard icon={Zap} label="Potential Savings" value="$2,840" change="18.4%" positive={true} note="AI identified savings" />
      </section>

      <section className="content-grid">
        <div className="panel chart-panel">
          <PanelTitle title="Cloud Spending Analytics" subtitle="Monthly expenditure overview" action="2026" />
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />
                <XAxis dataKey="month" stroke="#8793a8" tickLine={false} axisLine={false} />
                <YAxis stroke="#8793a8" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#111c30", border: "1px solid #34425c", borderRadius: 10 }} />
                <Bar dataKey="cost" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <PanelTitle title="Cost by Service" subtitle="Distribution of cloud expenses" />
          <div className="donut-area">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
<Pie
  data={liveServiceData}
  dataKey="cost"
  nameKey="name"
  innerRadius={62}
  outerRadius={92}
  paddingAngle={4}
>
  {liveServiceData.map((item) => (
    <Cell key={item.name} fill={item.color} />
  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#111c30", border: "1px solid #34425c", borderRadius: 10 }} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend-list">
            {liveServiceData.map((item) => (
              <div className="legend-item" key={item.name}>
                <span><i style={{ background: item.color }} />{item.name}</span>
                <strong>${item.cost.toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <PanelTitle title="AI Recommendations" subtitle="Smart opportunities to reduce your cloud bill" action="View all" />
        <div className="recommendation-row">
          <div className="recommend-icon"><Lightbulb /></div>
          <div className="recommend-copy">
            <h4>Optimize underutilized EC2 instances</h4>
            <p>Consider downsizing instances with consistently low CPU utilization.</p>
          </div>
          <strong className="saving">$840/mo</strong>
        </div>
        <div className="recommendation-row">
          <div className="recommend-icon cyan"><Database /></div>
          <div className="recommend-copy">
            <h4>Enable S3 lifecycle policies</h4>
            <p>Move infrequently accessed objects to lower-cost storage tiers.</p>
          </div>
          <strong className="saving">$520/mo</strong>
        </div>
      </section>
      <section className="panel">
  <div className="section-heading">
    <div>
      <h2>Recent Cloud Costs</h2>
      <p>Your latest expenses fetched from MongoDB</p>
    </div>
    <span className="date-label">
      {recentCosts.length} Records
    </span>
  </div>

  {loadingRecentCosts ? (
    <p>Loading recent costs...</p>
  ) : recentCosts.length === 0 ? (
    <p>No cloud costs found. Add your first cost record.</p>
  ) : (
    <div className="cost-list">
      {recentCosts.slice(0, 5).map((cost) => (
        <div className="cost-item" key={cost._id}>
          <div>
            <h3>{cost.serviceName}</h3>
            <p>{cost.region}</p>
            <small>
              {new Date(cost.usageDate).toLocaleDateString()}
            </small>
          </div>

          <strong>
            {cost.currency} {Number(cost.amount).toFixed(2)}
          </strong>
        </div>
      ))}
    </div>
  )}
</section>
    </>
  );
}

function CostAnalytics() {
  return (
    <>
      <div className="section-heading">
        <div><h2>Cost Analytics</h2><p>Understand where your cloud budget goes</p></div>
        <span className="date-label"><CalendarDays size={15} /> Jan – Jul 2026</span>
      </div>
      <section className="metric-grid">
        <MetricCard icon={DollarSign} label="Total Expenditure" value="$39,000" change="6.4%" positive={false} note="Across all services" />
        <MetricCard icon={BarChart3} label="Average Monthly Cost" value="$5,571" change="4.2%" positive={true} note="Average monthly spend" />
        <MetricCard icon={Target} label="Budget Used" value="78%" change="3.1%" positive={true} note="Of allocated budget" />
        <MetricCard icon={PieChart} label="Top Cost Service" value="EC2" change="38%" positive={false} note="Share of total spend" />
      </section>
      <section className="panel">
        <PanelTitle title="Monthly Cost Trend" subtitle="Current period compared with previous period" />
        <div className="chart-area tall">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={spendingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />
              <XAxis dataKey="month" stroke="#8793a8" tickLine={false} axisLine={false} />
              <YAxis stroke="#8793a8" tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "#111c30", border: "1px solid #34425c", borderRadius: 10 }} />
              <Line type="monotone" dataKey="cost" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} name="Current cost" />
              <Line type="monotone" dataKey="previous" stroke="#06b6d4" strokeWidth={2} strokeDasharray="5 5" name="Previous cost" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel">
        <PanelTitle title="Service-wise Cost Breakdown" subtitle="Estimated spending by AWS service" />
        <div className="service-table">
          {serviceData.map((item) => (
            <div className="service-row" key={item.name}>
              <span className="service-name"><i style={{ background: item.color }} />{item.name}</span>
              <div className="progress-track"><div style={{ width: `${(item.cost / 4800) * 100}%`, background: item.color }} /></div>
              <strong>${item.cost.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}


function AIPredictions({ monthlyCosts = [], aiPrediction = null, loadingPrediction = false }) {
  const history = [...monthlyCosts]
    .filter((item) => Number(item.cost) >= 0)
    .sort((a, b) => {
      return (
        (a.year - b.year) ||
        (a.monthNumber - b.monthNumber)
      );
    });

  const recentHistory = history.slice(-5);

  const values = recentHistory.map((item) => Number(item.cost));

  const average =
    values.length > 0
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : 0;

  let monthlyTrend = 0;

  if (values.length >= 2) {
    monthlyTrend =
      (values[values.length - 1] - values[0]) /
      (values.length - 1);
  }

  const nextMonthForecast = aiPrediction?.success
  ? Number(aiPrediction.predictedCost)
  : Math.max(0, average + monthlyTrend);

  const forecastData = recentHistory.map((item) => ({
    month: item.month,
    actual: Number(item.cost),
    predicted: null,
  }));

  const lastRecord = recentHistory[recentHistory.length - 1];

  if (lastRecord) {
    let year = lastRecord.year;
    let monthNumber = lastRecord.monthNumber;

    for (let i = 1; i <= 3; i++) {
      monthNumber++;

      if (monthNumber > 12) {
        monthNumber = 1;
        year++;
      }

      const monthName = new Date(year, monthNumber - 1)
        .toLocaleString("en-US", { month: "short" });

      forecastData.push({
        month: monthName,
        actual: null,
        predicted: Math.max(
          0,
          nextMonthForecast + monthlyTrend * (i - 1)
        ),
      });
    }
  }

  const hasData = recentHistory.length > 0;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>AI Cost Predictions</h2>
          <p>Forecast based on your actual monthly cloud spending</p>
        </div>
        <span className="status-pill">
  <Activity size={14} />
  {loadingPrediction
    ? "Training prediction..."
    : aiPrediction?.success
    ? `${aiPrediction.model} Model`
    : "Trend-based fallback"}
</span>
      </div>

      <section className="metric-grid">
        <MetricCard
          icon={BrainCircuit}
          label="Next Month Forecast"
          value={`$${nextMonthForecast.toFixed(2)}`}
          change={hasData ? "Estimated" : "No data"}
          positive={monthlyTrend <= 0}
          note="Based on monthly cost history"
        />

        <MetricCard
          icon={TrendingUp}
          label="Average Monthly Cost"
          value={`$${average.toFixed(2)}`}
          change="Historical"
          positive={true}
          note="Average of available months"
        />

        <MetricCard
          icon={Gauge}
          label="Available Data Points"
          value={String(values.length)}
          change="Records"
          positive={true}
          note="Months used for forecasting"
        />
        <MetricCard
  icon={BrainCircuit}
  label="Model MAE"
  value={
    aiPrediction?.success
      ? `$${Number(aiPrediction.meanAbsoluteError).toFixed(2)}`
      : "N/A"
  }
  change="Model Error"
  positive={true}
  note="Mean Absolute Error"
/>

        <MetricCard
          icon={Wallet}
          label="Monthly Trend"
          value={`${monthlyTrend >= 0 ? "+" : "-"}$${Math.abs(monthlyTrend).toFixed(2)}`}
          change={monthlyTrend > 0 ? "Increasing" : monthlyTrend < 0 ? "Decreasing" : "Stable"}
          positive={monthlyTrend <= 0}
          note="Average change per month"
        />
      </section>

      <section className="panel">
        <PanelTitle
          title="Future Spending Forecast"
          subtitle="Actual spending and ML-based future estimates"
        />

        <div className="chart-area tall">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />
                <XAxis dataKey="month" stroke="#8793a8" tickLine={false} axisLine={false} />
                <YAxis stroke="#8793a8" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "#111c30",
                    border: "1px solid #34425c",
                    borderRadius: 10
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.15}
                  strokeWidth={3}
                  name="Predicted cost"
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  name="Actual cost"
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p>Add cloud cost records across months to generate a forecast.</p>
          )}
        </div>
      </section>

      <section className="insight-box">
        <Sparkles size={22} />
        <div>
          <h3>Spending Insight</h3>
          <p>
            {!hasData
              ? "No monthly cost data is available yet. Add cloud cost records to generate a forecast."
              : values.length < 2
              ? "More monthly spending history is needed for a meaningful trend. Add records from additional months."
              : monthlyTrend > 0
              ? "Your spending trend is increasing. Review cloud resource usage to control costs."
              : "Your spending trend is stable or decreasing. Continue monitoring your monthly expenses."}
          </p>
        </div>
      </section>
    </>
  );
}




function AnomalyDetection({ monthlyCosts = [], costs = [] }) {

  // Step 1: Combine all services belonging to the same month
  const monthlyTotals = {};

  monthlyCosts.forEach((item) => {
    const year = Number(item.year);
    const monthNumber = Number(item.monthNumber);
    const cost = Number(item.cost);

    if (!year || !monthNumber || !Number.isFinite(cost) || cost < 0) {
      return;
    }

    const key = `${year}-${String(monthNumber).padStart(2, "0")}`;

    monthlyTotals[key] = (monthlyTotals[key] || 0) + cost;
  });

  const history = Object.entries(monthlyTotals)
    .map(([key, cost]) => {
      const [year, monthNumber] = key.split("-").map(Number);

      return {
        key,
        year,
        monthNumber,
        cost,
        month: new Date(year, monthNumber - 1)
          .toLocaleString("en-US", { month: "long" }),
      };
    })
    .sort((a, b) => a.key.localeCompare(b.key));

  // Step 2: Detect overall monthly spending increases
  const anomalies = [];

  for (let i = 2; i < history.length; i++) {
    const previousAverage =
      (history[i - 1].cost + history[i - 2].cost) / 2;

    const currentCost = history[i].cost;

    if (previousAverage <= 0) continue;

    const increase =
      ((currentCost - previousAverage) / previousAverage) * 100;

    if (increase >= 20) {
      anomalies.push({
        id: `overall-${history[i].key}`,
        month: `${history[i].month} ${history[i].year}`,
        increase: increase.toFixed(1),
        level:
          increase >= 50 ? "High" :
          increase >= 30 ? "Medium" : "Low",
        currentCost,
      });
    }
  }

  // Step 3: Calculate service-wise monthly spending
  const serviceMonthlyTotals = {};

  costs.forEach((item) => {
    const service = (item.serviceName || "Unknown").trim();
    const currency = (item.currency || "USD").trim();
    const date = new Date(item.usageDate);
    const amount = Number(item.amount);

    if (
      Number.isNaN(date.getTime()) ||
      !Number.isFinite(amount) ||
      amount < 0
    ) return;

    const monthKey =
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    const key = `${service}_${currency}`;

    if (!serviceMonthlyTotals[key]) {
      serviceMonthlyTotals[key] = {
        service,
        currency,
        months: {},
      };
    }

    serviceMonthlyTotals[key].months[monthKey] =
      (serviceMonthlyTotals[key].months[monthKey] || 0) + amount;
  });

  // Step 4: Detect service-wise increases
  Object.values(serviceMonthlyTotals).forEach((serviceData) => {
    const months = Object.entries(serviceData.months)
      .sort((a, b) => a[0].localeCompare(b[0]));

    if (months.length < 2) return;

    const [previousMonth, previous] = months[months.length - 2];
    const [currentMonth, current] = months[months.length - 1];

    if (previous <= 0) return;

    const increase = ((current - previous) / previous) * 100;

    if (increase > 30) {
      anomalies.push({
        id: `service-${serviceData.service}-${currentMonth}`,
        service: serviceData.service,
        month: currentMonth,
        increase: increase.toFixed(1),
        level: increase >= 50 ? "High" : "Medium",
        currentCost: current,
      });
    }
  });

  // Step 5: Calculate priority counts
  const highPriority = anomalies.filter(
    (item) => item.level === "High"
  ).length;

  const mediumPriority = anomalies.filter(
    (item) => item.level === "Medium"
  ).length;

  const lowPriority = anomalies.filter(
    (item) => item.level === "Low"
  ).length;

  const hasEnoughData = history.length >= 3;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Anomaly Detection</h2>
          <p>Identify unusual changes in your actual cloud spending</p>
        </div>

        <span className="status-pill warning">
          <AlertTriangle size={14} />
          {hasEnoughData
            ? `${anomalies.length} detected alerts`
            : "Building history"}
        </span>
      </div>

      <section className="metric-grid">
        <MetricCard
          icon={ShieldAlert}
          label="Detected Anomalies"
          value={String(anomalies.length).padStart(2, "0")}
          change="20% threshold"
          positive={anomalies.length === 0}
          note="Unusual monthly increases"
        />

        <MetricCard
          icon={AlertTriangle}
          label="High Priority"
          value={String(highPriority).padStart(2, "0")}
          change="50% or more"
          positive={highPriority === 0}
          note="Requires investigation"
        />

        <MetricCard
          icon={Activity}
          label="Monitoring Status"
          value={hasEnoughData ? "Active" : "Waiting"}
          change={hasEnoughData ? "Data ready" : "Need history"}
          positive={hasEnoughData}
          note="Monthly spending analysis"
        />

        <MetricCard
          icon={ChartNoAxesCombined}
          label="Data Points"
          value={String(history.length)}
          change="Months"
          positive={true}
          note="Available monthly records"
        />

        <MetricCard
          icon={Activity}
          label="Medium Priority"
          value={String(mediumPriority).padStart(2, "0")}
          change="30% to 49% increase"
          positive={mediumPriority === 0}
          note="Needs attention"
        />

        <MetricCard
          icon={ShieldAlert}
          label="Low Priority"
          value={String(lowPriority).padStart(2, "0")}
          change="20% to 29% increase"
          positive={lowPriority === 0}
          note="Monitor spending"
        />
      </section>

      <section className="panel">
        <PanelTitle
          title="Recent Spending Alerts"
          subtitle="Unusual monthly spending increases compared with previous spending"
        />

        {!hasEnoughData ? (
          <p>
            At least 3 months of spending data is required to detect
            unusual increases. Keep adding monthly cost records.
          </p>
        ) : anomalies.length === 0 ? (
          <p>
            No unusual spending increases detected in the available data.
          </p>
        ) : (
          anomalies.slice().reverse().map((item) => (
            <div className="alert-row" key={item.id}>
              <div className="alert-symbol">
                <AlertTriangle size={20} />
              </div>

              <div className="alert-copy">
                <div className="alert-title">
                  <h4>{item.service || "Overall Cloud Spending"}</h4>
                  <span className={`priority ${item.level.toLowerCase()}`}>
                    {item.level} Priority
                  </span>
                </div>

                <p>
                  {item.service
                    ? `${item.service} spending increased by ${item.increase}% in ${item.month}.`
                    : `Overall spending increased by ${item.increase}% in ${item.month} compared with the previous two-month average.`}
                </p>

                <small>
                  <Clock3 size={13} /> {item.month}
                </small>
              </div>

              <strong className="alert-amount">
                +{item.increase}%
              </strong>
            </div>
          ))
        )}
      </section>
    </>
  );
}


function Recommendations({ monthlyCosts = [], costs = [] }) {
  const history = [...monthlyCosts]
    .filter((item) => Number(item.cost) >= 0)
    .sort((a, b) =>
      (a.year - b.year) || (a.monthNumber - b.monthNumber)
    );

  const latest = history.length
    ? Number(history[history.length - 1].cost)
    : 0;

  const previous = history.length >= 2
    ? Number(history[history.length - 2].cost)
    : null;

  const increasePercent =
    previous !== null && previous > 0
      ? ((latest - previous) / previous) * 100
      : null;

  const items = [];
  // Analyze spending service-wise
const serviceTotals = costs.reduce((totals, cost) => {
  const serviceName = cost.serviceName || "Unknown";
  const currency = cost.currency || "USD";
  const key = `${serviceName} (${currency})`;

  totals[key] = (totals[key] || 0) + Number(cost.amount || 0);

  return totals;
}, {});

// Find the service with the highest spending
const highestService = Object.entries(serviceTotals)
  .sort((a, b) => b[1] - a[1])[0];

  if (history.length < 2) {
    items.push({
      icon: Activity,
      title: "Build spending history",
      desc: "Add cloud cost records for multiple months to identify spending patterns and generate more relevant recommendations.",
      tag: "Data needed",
    });
  } else if (increasePercent > 0) {
    items.push({
      icon: TrendingUp,
      title: "Review increasing cloud spending",
      desc: `Your latest monthly spending increased by ${increasePercent.toFixed(1)}% compared with the previous month. Review recent usage and identify the cause.`,
      tag: "High priority",
    });
  } else {
    items.push({
      icon: CheckCircle2,
      title: "Maintain spending discipline",
      desc: "Your latest monthly spending has not increased compared with the previous month. Continue monitoring usage and budgets.",
      tag: "Monitoring",
    });
  }

  items.push(
    {
      icon: Cpu,
      title: "Review compute resources",
      desc: "Check whether virtual machines and compute resources are properly sized. Avoid paying for resources that are not being used.",
      tag: "General optimization",
    },
    {
      icon: Database,
      title: "Optimize storage usage",
      desc: "Review stored data and consider lifecycle policies to move infrequently accessed data to lower-cost storage tiers.",
      tag: "General optimization",
    },
    {
      icon: HardDrive,
      title: "Check unused storage resources",
      desc: "Review unattached storage volumes and unnecessary snapshots before removing anything.",
      tag: "General optimization",
    }
  );
  // Generate a service-wise recommendation
if (highestService) {
  const [serviceName, amount] = highestService;

  items.push({
    icon: TrendingUp,
    title: `Monitor ${serviceName}`,
    desc: `${serviceName} has the highest recorded spending of ${amount.toFixed(2)}. Review its usage and identify possible cost-saving opportunities.`,
    tag: "Data-driven insight",
    estimatedSavings: amount * 0.10,
  });
}

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>AI Recommendations</h2>
          <p>Cost optimization suggestions based on your spending data</p>
        </div>
        <span className="status-pill">
          <Sparkles size={14} /> Smart insights
        </span>
      </div>

      <section className="savings-banner">
        <div className="savings-icon">
          <Lightbulb size={25} />
        </div>
        <div>
          <span>Latest Monthly Cloud Spending</span>
          <h2>
            {history.length
              ? `$${latest.toFixed(2)}`
              : "No data"}
          </h2>
          <p>
            {history.length
              ? "Based on your saved monthly cost records"
              : "Add cloud cost records to receive recommendations"}
          </p>
        </div>
      </section>

      <section className="recommendation-grid">
        {items.map((item, index) => {
          const Icon = item.icon;
          const priority =
  item.tag === "High priority"
    ? "High"
    : item.tag === "Data-driven insight"
    ? "Medium"
    : "Low";

          return (
            <div className="recommend-card" key={index}>
              <div className="recommend-card-top">
                <div className="recommend-icon">
                  <Icon />
                </div>
                <span className="status-pill">{item.tag}</span>
                <span className={`priority ${priority.toLowerCase()}`}>
  {priority} Priority
</span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.desc}</p>

              <div className="recommend-card-bottom">
                {item.estimatedSavings !== undefined && (
  <div
    style={{
      marginTop: "12px",
      color: "#34d399",
      fontWeight: "bold",
      fontSize: "14px",
    }}
  >
    Estimated Potential Savings: ${item.estimatedSavings.toFixed(2)}
  </div>
)}
                <strong>Review suggestion</strong>
                <button
                  className="small-button"
                  onClick={() =>
                    window.alert(
                      "Review this recommendation in your cloud environment. No AWS resources are connected yet."
                    )
                  }
                >
                  Review <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}

function AWSResources({ costs = [] }) {
  
const resources = [
  {
    name: "EC2 Cost Records",
    type: "Compute",
    count: String(costs.filter(c => (c.serviceName || "").toLowerCase().includes("ec2")).length),
    icon: Cpu,
    status: "Tracked"
  },
  {
    name: "S3 Cost Records",
    type: "Storage",
    count: String(costs.filter(c => {
      const name = (c.serviceName || "").toLowerCase();
      return name.includes("s3") || name.includes("storage");
    }).length),
    icon: Database,
    status: "Tracked"
  },
  {
    name: "RDS Cost Records",
    type: "Database",
    count: String(costs.filter(c => (c.serviceName || "").toLowerCase().includes("rds")).length),
    icon: Server,
    status: "Tracked"
  },
  {
    name: "EBS Cost Records",
    type: "Storage",
    count: String(costs.filter(c => (c.serviceName || "").toLowerCase().includes("ebs")).length),
    icon: HardDrive,
    status: "Tracked"
  }
];


const emptyServices = () => ({
  EC2: 0,
  S3: 0,
  EBS: 0,
  RDS: 0,
});

const serviceSpending = {
  USD: emptyServices(),
  INR: emptyServices(),
};

costs.forEach((cost) => {
  const name = (cost.serviceName || "").toLowerCase();
  const currency = (cost.currency || "USD").toUpperCase();

  if (!serviceSpending[currency]) return;

  let service = null;

  if (name.includes("ec2")) {
    service = "EC2";
  } else if (name.includes("ebs")) {
    service = "EBS";
  } else if (name.includes("s3") || name.includes("storage")) {
    service = "S3";
  } else if (name.includes("rds")) {
    service = "RDS";
  }

  if (service) {
    serviceSpending[currency][service] += Number(cost.amount || 0);
  }
});

const estimatedSavings = {
  USD:
    serviceSpending.USD.EC2 * 0.15 +
    serviceSpending.USD.S3 * 0.10 +
    serviceSpending.USD.EBS * 0.20 +
    serviceSpending.USD.RDS * 0.15,

  INR:
    serviceSpending.INR.EC2 * 0.15 +
    serviceSpending.INR.S3 * 0.10 +
    serviceSpending.INR.EBS * 0.20 +
    serviceSpending.INR.RDS * 0.15,
};

const serviceRanking = {
  USD: Object.entries(serviceSpending.USD).sort((a, b) => b[1] - a[1]),
  INR: Object.entries(serviceSpending.INR).sort((a, b) => b[1] - a[1]),
};

const highestCostService = {
  USD: serviceRanking.USD[0],
  INR: serviceRanking.INR[0],
};

const totalTrackedSpending = {
  USD: Object.values(serviceSpending.USD).reduce((a, b) => a + b, 0),
  INR: Object.values(serviceSpending.INR).reduce((a, b) => a + b, 0),
};

  const optimizationTips = [
  {
    service: "EC2 Instances",
    issue: "Over-provisioned compute resources",
    action: "Consider downsizing underutilized instances.",
    savings: "Potential compute savings",
  },
  {
    service: "S3 Buckets",
    issue: "Storage costs can increase over time",
    action: "Use lifecycle policies to move older data to cheaper storage.",
    savings: "Potential storage savings",
  },
  {
    service: "EBS Volumes",
    issue: "Unused volumes may increase costs",
    action: "Review unattached volumes and remove unnecessary ones.",
    savings: "Potential storage savings",
  },
  {
    service: "RDS Databases",
    issue: "Database resources may be oversized",
    action: "Review instance sizing and database utilization.",
    savings: "Potential database savings",
  },
];
  return (
    <>
      <div className="section-heading">
        <div><h2>AWS Resources</h2><p>Overview of your cloud infrastructure resources</p></div>
        <span className="status-pill warning">Demo resource data</span>
      </div>
      <section className="metric-grid">
  <MetricCard
    icon={Server}
    label="Total Cost Records"
    value={String(costs.length)}
    change="MongoDB records"
    positive={true}
    note="All tracked services"
  />

  <MetricCard
    icon={Activity}
    label="EC2 Records"
    value={String(costs.filter(c => (c.serviceName || "").toLowerCase().includes("ec2")).length)}
    change="Tracked"
    positive={true}
    note="Compute cost records"
  />

  <MetricCard
    icon={Database}
    label="Storage Records"
    value={String(costs.filter(c => {
      const name = (c.serviceName || "").toLowerCase();
      return name.includes("s3") || name.includes("storage") || name.includes("ebs");
    }).length)}
    change="Tracked"
    positive={true}
    note="S3 and EBS records"
  />

  <MetricCard
    icon={Cloud}
    label="Database Records"
    value={String(costs.filter(c => (c.serviceName || "").toLowerCase().includes("rds")).length)}
    change="Tracked"
    positive={true}
    note="RDS cost records"
  />
</section>
      <section className="panel">
        <PanelTitle title="Resource Inventory" subtitle="Sample AWS resource inventory" />
        <div className="resource-grid">
          {resources.map((resource) => {
            const Icon = resource.icon;
            return (
              <div className="resource-card" key={resource.name}>
                <div className="resource-icon"><Icon size={21} /></div>
                <div className="resource-info"><h3>{resource.name}</h3><p>{resource.type}</p></div>
                <strong className="resource-count">{resource.count}</strong>
                <span className="resource-status"><i />{resource.status}</span>
              </div>
            );
          })}
        </div>
      </section>
      
<section className="metric-grid">
  <MetricCard
    icon={Wallet}
    label="Potential Savings (USD)"
    value={`$${estimatedSavings.USD.toFixed(2)}`}
    change="Estimated"
    positive={true}
    note="Based on USD costs"
  />

  <MetricCard
    icon={Wallet}
    label="Potential Savings (INR)"
    value={`₹${estimatedSavings.INR.toFixed(2)}`}
    change="Estimated"
    positive={true}
    note="Based on INR costs"
  />

  <MetricCard
    icon={Server}
    label="EC2 Spending (USD)"
    value={`$${serviceSpending.USD.EC2.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="EC2 services"
  />

  <MetricCard
    icon={Server}
    label="EC2 Spending (INR)"
    value={`₹${serviceSpending.INR.EC2.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="EC2 services"
  />

  <MetricCard
    icon={Database}
    label="S3 Spending (USD)"
    value={`$${serviceSpending.USD.S3.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Storage services"
  />

  <MetricCard
    icon={Database}
    label="S3 Spending (INR)"
    value={`₹${serviceSpending.INR.S3.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Storage services"
  />

  <MetricCard
    icon={HardDrive}
    label="EBS Spending (USD)"
    value={`$${serviceSpending.USD.EBS.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Volume services"
  />

  <MetricCard
    icon={HardDrive}
    label="EBS Spending (INR)"
    value={`₹${serviceSpending.INR.EBS.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Volume services"
  />

  <MetricCard
    icon={Database}
    label="RDS Spending (USD)"
    value={`$${serviceSpending.USD.RDS.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Database services"
  />

  <MetricCard
    icon={Database}
    label="RDS Spending (INR)"
    value={`₹${serviceSpending.INR.RDS.toFixed(2)}`}
    change="Recorded cost"
    positive={true}
    note="Database services"
  />
</section>

<section className="metric-grid">
  <MetricCard
    icon={TrendingUp}
    label="Highest Cost Service (USD)"
    value={highestCostService.USD[0]}
    change="Top USD spending service"
    positive={false}
    note={`$${highestCostService.USD[1].toFixed(2)} recorded`}
  />

  <MetricCard
    icon={TrendingUp}
    label="Highest Cost Service (INR)"
    value={highestCostService.INR[0]}
    change="Top INR spending service"
    positive={false}
    note={`₹${highestCostService.INR[1].toFixed(2)} recorded`}
  />

  <MetricCard
    icon={Wallet}
    label="Total Spending (USD)"
    value={`$${totalTrackedSpending.USD.toFixed(2)}`}
    change="Recorded costs"
    positive={true}
    note="EC2, S3, EBS and RDS"
  />

  <MetricCard
    icon={Wallet}
    label="Total Spending (INR)"
    value={`₹${totalTrackedSpending.INR.toFixed(2)}`}
    change="Recorded costs"
    positive={true}
    note="EC2, S3, EBS and RDS"
  />
</section>

     <section className="panel">
  <PanelTitle
    title="Cloud Cost Optimization"
    subtitle="Smart recommendations to reduce cloud spending"
  />
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "16px",
    }}
  >
    {optimizationTips.map((tip) => (
      <div
        key={tip.service}
        style={{
          padding: "18px",
          borderRadius: "12px",
          background: "#172337",
          border: "1px solid #334155",
        }}
      >
        <h3>{tip.service}</h3>
        <p style={{ color: "#f59e0b", marginTop: "10px" }}>
          {tip.issue}
        </p>
        <p style={{ marginTop: "10px", lineHeight: "1.6" }}>
          {tip.action}
        </p>
        <p style={{ color: "#10b981", marginTop: "12px", fontWeight: "600" }}>
  {tip.savings}: {tip.savingsRate}% target
</p>
      </div>
    ))}
  </div>
</section>
    </>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [costSummary, setCostSummary] = useState({
  totalSpend: 0,
  totalRecords: 0,
  serviceBreakdown: [],
});
const [recentCosts, setRecentCosts] = useState([]);
const [loadingRecentCosts, setLoadingRecentCosts] = useState(true);
const [monthlyCosts, setMonthlyCosts] = useState([]);
const [loadingMonthlyCosts, setLoadingMonthlyCosts] = useState(true);
const [aiPrediction, setAiPrediction] = useState(null);
const [loadingPrediction, setLoadingPrediction] = useState(true);
useEffect(() => {
  const fetchPrediction = async () => {
    try {
      const data = await getAIPrediction();

      if (data.success) {
        setAiPrediction(data);
      }
    } catch (error) {
      console.error("AI prediction error:", error.message);
    } finally {
      setLoadingPrediction(false);
    }
  };

  fetchPrediction();
}, []);

useEffect(() => {
  const fetchRecentCosts = async () => {
    try {
      const data = await getCosts();

      if (data.success) {
        setRecentCosts(data.data);
      }
    } catch (error) {
      console.error("Recent costs error:", error.message);
    } finally {
      setLoadingRecentCosts(false);
    }
  };

  fetchRecentCosts();
}, []);
useEffect(() => {
  const fetchMonthlyCosts = async () => {
    try {
      const data = await getMonthlyCosts();

      if (data.success) {
  console.log("Monthly API Response:", data);
  console.log("Monthly Records:", data.data);

  setMonthlyCosts(data.data);
}
    } catch (error) {
      console.error("Monthly costs error:", error.message);
    } finally {
      setLoadingMonthlyCosts(false);
    }
  };

  fetchMonthlyCosts();
}, []);
const [loadingCosts, setLoadingCosts] = useState(true);

useEffect(() => {
  const fetchCostSummary = async () => {
    try {
      const data = await getCostSummary();

      if (data.success) {
        setCostSummary(data);
      }
    } catch (error) {
      console.error("Cost summary error:", error.message);
    } finally {
      setLoadingCosts(false);
    }
  };

  fetchCostSummary();
}, []);

  const pageDescriptions = {
    "Overview": "Your cloud financial command center",
    "Cost Analytics": "Detailed insights into cloud expenditure",
    "AI Predictions": "Forecast cloud spending with AI-powered insights",
    "Anomaly Detection": "Detect unusual spending patterns",
    "Recommendations": "Discover ways to optimize cloud costs",
    "AWS Resources": "Monitor your cloud infrastructure"
  };
  const handleAddCost = async (costData) => {
  const result = await addCost(costData);

  if (result.success) {
    const [summaryData, costsData, monthlyData] = await Promise.all([
      getCostSummary(),
      getCosts(),
      getMonthlyCosts(),
    ]);

    if (summaryData.success) {
      setCostSummary({
        totalSpend: summaryData.totalSpend,
        totalRecords: summaryData.totalRecords,
        serviceBreakdown: summaryData.serviceBreakdown || [],
      });
    }

    if (costsData.success) {
      setRecentCosts(costsData.data || []);
    }

    if (monthlyData.success) {
      setMonthlyCosts(monthlyData.data || []);
    }
  }

  return result;
};
const handleUpdateCost = async (id, costData) => {
  const result = await updateCost(id, costData);

  if (result.success) {
    const [summaryData, costsData, monthlyData] = await Promise.all([
      getCostSummary(),
      getCosts(),
      getMonthlyCosts(),
    ]);

    if (summaryData.success) {
      setCostSummary({
        totalSpend: summaryData.totalSpend,
        totalRecords: summaryData.totalRecords,
        serviceBreakdown: summaryData.serviceBreakdown || [],
      });
    }

    if (costsData.success) {
      setRecentCosts(costsData.data || []);
    }

    if (monthlyData.success) {
      setMonthlyCosts(monthlyData.data || []);
    }
  }

  return result;
};

const handleDeleteCost = async (id) => {
  const confirmed = window.confirm("Are you sure you want to delete this cost record?");

  if (!confirmed) return;

  const result = await deleteCost(id);

  if (result.success) {
    const [summaryData, costsData, monthlyData] = await Promise.all([
      getCostSummary(),
      getCosts(),
      getMonthlyCosts(),
    ]);

    if (summaryData.success) {
      setCostSummary({
        totalSpend: summaryData.totalSpend,
        totalRecords: summaryData.totalRecords,
        serviceBreakdown: summaryData.serviceBreakdown || [],
      });
    }

    if (costsData.success) {
      setRecentCosts(costsData.data || []);
    }

    if (monthlyData.success) {
      setMonthlyCosts(monthlyData.data || []);
    }
  }

  return result;
};

  const pageComponents = {
   
"Overview": (
  <>
    <Overview
      costSummary={costSummary}
      loadingCosts={loadingCosts}
      recentCosts={recentCosts}
      loadingRecentCosts={loadingRecentCosts}
      monthlyCosts={monthlyCosts}
      loadingMonthlyCosts={loadingMonthlyCosts}
      onAddCost={handleAddCost}
    />

   <CSVImport
  onImported={async () => {
    const [summaryData, costsData, monthlyData] = await Promise.all([
      getCostSummary(),
      getCosts(),
      getMonthlyCosts(),
    ]);

    if (summaryData.success) {
      setCostSummary({
        totalSpend: summaryData.totalSpend,
        totalRecords: summaryData.totalRecords,
        serviceBreakdown: summaryData.serviceBreakdown || [],
      });
    }

    if (costsData.success) setRecentCosts(costsData.data || []);

    if (monthlyData.success) setMonthlyCosts(monthlyData.data || []);
  }}
/>
  </>
),
"Cost Management": (
  <CostManagement
    costs={recentCosts}
    loading={loadingRecentCosts}
    onUpdateCost={handleUpdateCost}
    onDeleteCost={handleDeleteCost}
  />
),
    "Cost Analytics": <CostAnalytics />,
    "AI Predictions": (
  <AIPredictions
    monthlyCosts={monthlyCosts}
    aiPrediction={aiPrediction}
    loadingPrediction={loadingPrediction}
  />
),
    "Anomaly Detection": (
  <AnomalyDetection
    monthlyCosts={monthlyCosts}
    costs={recentCosts}
  />
),
    "Recommendations": (
  <Recommendations
    monthlyCosts={monthlyCosts}
    costs={recentCosts}
  />
),
    "AWS Resources": <AWSResources costs={recentCosts} />,
    "Settings": <SettingsPage />,
  };

  const selectPage = (page) => {
    setActivePage(page);
    setMobileOpen(false);
    setSearchText("");
  };

  return (
    <div className="app-shell">
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Cloud size={23} /></div>
          <div><h2>CloudCost <span>AI</span></h2><p>CLOUD INTELLIGENCE</p></div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}><X /></button>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => selectPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === "Anomaly Detection" && <i className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={19} />
            <h4>Optimize smarter</h4>
            <p>Use intelligent insights to make better cloud decisions.</p>
          </div>
          <button
  className={`nav-item settings-item ${activePage === "Settings" ? "active" : ""}`}
  onClick={() => selectPage("Settings")}
>
            <Settings size={19} /><span>Settings</span>
          </button>
          <div className="profile">
            <div className="avatar">CC</div>
            <div><strong>Cloud Admin</strong><small>Demo workspace</small></div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu /></button>
            <div><h1>{activePage === "Overview" ? "Cloud Overview" : activePage}</h1><p>{pageDescriptions[activePage]}</p></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search dashboard..." />
            </label>
            <button className="icon-button" title="Notifications" onClick={() => selectPage("Anomaly Detection")}><Bell size={19} /><i /></button>
            <div className="top-avatar">CC</div>
          </div>
        </header>

        {searchText.trim() ? (
          <div className="search-results">
            <h2>Dashboard search</h2>
            <p>Matching pages for "{searchText}"</p>
            {navItems.filter((item) => item.name.toLowerCase().includes(searchText.toLowerCase())).map((item) => (
              <button key={item.name} className="search-result-item" onClick={() => selectPage(item.name)}>
                <item.icon size={18} />{item.name}<ArrowUpRight size={15} />
              </button>
            ))}
            {navItems.every((item) => !item.name.toLowerCase().includes(searchText.toLowerCase())) && <p>No matching pages found.</p>}
          </div>
        ) : (
          <div className="page-content">
            {pageComponents[activePage]}
          </div>
        )}

        <footer className="footer">
          <span>© 2026 CloudCost AI</span>
          <span><i /> All systems operational</span>
          <span>Built for smarter cloud spending</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
