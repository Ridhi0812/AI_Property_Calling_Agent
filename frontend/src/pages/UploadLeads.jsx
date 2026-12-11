import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FileSpreadsheet,
  Upload,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { campaignAPI, uploadAPI } from "../services/api";

export default function UploadLeads() {
  const [searchParams] = useSearchParams();

  const [campaigns, setCampaigns] = useState([]);
  const [campaignId, setCampaignId] = useState(
    searchParams.get("campaign") || ""
  );

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Load campaigns
  useEffect(() => {
    campaignAPI
      .list()
      .then((response) => setCampaigns(response.data))
      .catch(() => setError("Could not load campaigns."));
  }, []);

  // Upload Excel file
  async function handleUpload(e) {
    e.preventDefault();

    if (!campaignId || !file) {
      setError("Select a campaign and an Excel file.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await uploadAPI.upload(
        Number(campaignId),
        file
      );

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Upload failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Upload Leads</h1>
          <p>
            Import property prospects from an Excel spreadsheet
          </p>
        </div>
      </div>

      {/* Upload Layout */}
      <div className="upload-layout">
        {/* Upload Form */}
        <div className="panel upload-panel">
          <div className="upload-heading">
            <div className="upload-icon">
              <FileSpreadsheet size={25} />
            </div>

            <h3>Import Excel File</h3>
            <p>Upload your contacts to a property campaign</p>
          </div>

          <form onSubmit={handleUpload}>
            {/* Campaign Selection */}
            <label>Select Campaign</label>

            <select
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              required
            >
              <option value="">Choose a campaign</option>

              {campaigns.map((campaign) => (
                <option
                  key={campaign.id}
                  value={campaign.id}
                >
                  {campaign.name}
                </option>
              ))}
            </select>

            {/* File Selection */}
            <label>Excel File</label>

            <label className="file-drop">
              <Upload size={30} />

              <strong>
                {file ? file.name : "Choose an Excel file"}
              </strong>

              <span>
                Click to browse · XLS or XLSX · Max 10 MB
              </span>

              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => {
                  const selected = e.target.files?.[0];

                  if (selected) {
                    setFile(selected);
                    setError("");
                    setResult(null);
                  }
                }}
              />
            </label>

            {/* Selected File */}
            {file && (
              <div className="selected-file">
                <FileSpreadsheet size={18} />

                <span>{file.name}</span>

                <button
                  type="button"
                  onClick={() => setFile(null)}
                >
                  Remove
                </button>
              </div>
            )}

            {/* Consent Notice */}
            <div className="consent-notice">
              <AlertCircle size={18} />

              <div>
                <strong>Consent requirement</strong>

                <p>
                  Only contacts with valid, verifiable consent
                  may be eligible for calling. Uploading contacts
                  does not initiate calls.
                </p>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              className="primary-button full-width"
              type="submit"
              disabled={loading || !file || !campaignId}
            >
              {loading ? "Uploading..." : "Upload Leads"}

              {!loading && <Upload size={17} />}
            </button>
          </form>
        </div>

        {/* Excel Format Guide */}
        <div className="panel upload-guide">
          <h3>Excel format requirements</h3>

          <p>Your spreadsheet must contain these columns:</p>

          <div className="column-example">
            <div>
              Phone <span className="required">*</span>
            </div>

            <div>Name</div>

            <div>
              Consent <span className="required">*</span>
            </div>
          </div>

          <div className="example-row">
            <code>9876543210</code>
            <code>Rahul</code>
            <code>Yes</code>
          </div>

          <div className="example-row">
            <code>9876543211</code>
            <code>Priya</code>
            <code>No</code>
          </div>

          <ul>
            <li>Phone numbers should be valid Indian mobile numbers.</li>
            <li>Consent column is mandatory.</li>
            <li>Name column is optional.</li>
            <li>Duplicate numbers will be skipped.</li>
            <li>Suppressed contacts will not be eligible.</li>
          </ul>
        </div>
      </div>

      {/* Upload Result */}
      {result && (
        <div className="panel upload-result">
          <div className="result-heading">
            <CheckCircle2 size={22} />

            <div>
              <h3>Upload completed</h3>
              <p>{result.message}</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="summary-card">
              <span>Valid Numbers</span>
              <strong>{result.total_valid_numbers}</strong>
            </div>

            <div className="summary-card">
              <span>Added</span>
              <strong>{result.added}</strong>
            </div>

            <div className="summary-card">
              <span>Duplicates</span>
              <strong>{result.duplicates}</strong>
            </div>

            <div className="summary-card">
              <span>Suppressed</span>
              <strong>{result.suppressed}</strong>
            </div>

            <div className="summary-card">
              <span>Eligible</span>
              <strong>{result.eligible_for_simulation}</strong>
            </div>

            <div className="summary-card">
              <span>Not Eligible</span>
              <strong>{result.not_eligible}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}