import { useState } from "react";
import { importCostsCSV } from "../services/api";

function CSVImport({ onImported }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a CSV file first.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setResult(null);

      const response = await importCostsCSV(file);

      setResult(response);
      setMessage(response.message);

      setFile(null);

      if (onImported) {
        await onImported();
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "CSV import failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "24px",
        border: "1px solid #334155",
        borderRadius: "16px",
        margin: "20px 0",
        background: "#111827",
      }}
    >
      <h3 style={{ marginTop: 0 }}>Import Cloud Costs</h3>

      <p style={{ color: "#94a3b8" }}>
        Upload your cloud cost CSV file to import records.
      </p>

      <label
        style={{
          display: "block",
          padding: "25px",
          border: "2px dashed #64748b",
          borderRadius: "12px",
          textAlign: "center",
          cursor: "pointer",
          marginBottom: "15px",
        }}
      >
        <div style={{ fontSize: "28px", marginBottom: "10px" }}>
          📂
        </div>

        <strong>Choose a CSV file</strong>

        <p style={{ color: "#94a3b8", marginBottom: 0 }}>
          Select a file from your computer
        </p>

        <input
          type="file"
          accept=".csv"
          style={{ display: "none" }}
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setMessage("");
            setResult(null);
          }}
        />
      </label>

      {file && (
        <p style={{ color: "#38bdf8" }}>
          Selected: {file.name}
        </p>
      )}

      <button
        onClick={handleUpload}
        disabled={loading}
        style={{
          padding: "12px 20px",
          borderRadius: "8px",
          border: "none",
          background: loading ? "#475569" : "#6366f1",
          color: "white",
          cursor: loading ? "not-allowed" : "pointer",
          fontWeight: "bold",
        }}
      >
        {loading ? "Importing CSV..." : "Upload CSV"}
      </button>

      {message && (
        <div
          style={{
            marginTop: "18px",
            padding: "14px",
            borderRadius: "10px",
            background: result?.success ? "#142b25" : "#1e293b",
            color: result?.success ? "#34d399" : "#fbbf24",
          }}
        >
          {message}
        </div>
      )}

      {result?.success && (
        <div
          style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            marginTop: "15px",
          }}
        >
          <div
            style={{
              padding: "15px",
              borderRadius: "10px",
              background: "#142b25",
              flex: "1",
              minWidth: "120px",
            }}
          >
            <p style={{ color: "#34d399" }}>Imported</p>
            <h2>{result.importedRecords}</h2>
          </div>

          <div
            style={{
              padding: "15px",
              borderRadius: "10px",
              background: "#292317",
              flex: "1",
              minWidth: "120px",
            }}
          >
            <p style={{ color: "#fbbf24" }}>Skipped</p>
            <h2>{result.skippedRecords}</h2>
          </div>
        </div>
      )}

      <p
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginTop: "15px",
        }}
      >
        Supported format: CSV | Maximum file size: 2 MB
      </p>
    </div>
  );
}

export default CSVImport;