
import React, { useState } from "react";

function Settings() {
  const [workspace, setWorkspace] = useState(
    localStorage.getItem("cloudWorkspace") || "Cloud Admin"
  );

  const [currency, setCurrency] = useState(
    localStorage.getItem("cloudCurrency") || "USD"
  );

  const handleSave = () => {
    localStorage.setItem("cloudWorkspace", workspace);
    localStorage.setItem("cloudCurrency", currency);
    alert("Settings saved successfully!");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Workspace Settings</h2>
      <p>Manage your CloudCost AI preferences.</p>

      <div style={{
        background: "#131f32",
        padding: "25px",
        borderRadius: "12px",
        marginTop: "20px",
        maxWidth: "600px"
      }}>
        <h3>General Settings</h3>

        <label>Workspace Name</label>
        <input
          value={workspace}
          onChange={(e) => setWorkspace(e.target.value)}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "10px 0 20px",
            borderRadius: "6px"
          }}
        />

        <label>Default Currency</label>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "10px 0 20px",
            borderRadius: "6px"
          }}
        >
          <option value="USD">USD ($)</option>
          <option value="INR">INR (₹)</option>
          <option value="EUR">EUR (€)</option>
        </select>

        <button onClick={handleSave}>
          Save Settings
        </button>
      </div>
    </div>
  );
}

export default Settings;
