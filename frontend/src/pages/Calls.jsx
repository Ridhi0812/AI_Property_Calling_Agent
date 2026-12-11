import { useEffect, useState } from "react";
import { PhoneCall, Clock, FileText } from "lucide-react";
import { callAPI, leadAPI, campaignAPI } from "../services/api";
import StatusBadge from "../components/StatusBadge";

export default function Calls() {
  const [calls, setCalls] = useState([]);
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCall, setSelectedCall] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [callsResponse, leadsResponse, campaignResponse] =
          await Promise.all([
            callAPI.list(),
            leadAPI.list(),
            campaignAPI.list(),
          ]);

        setCalls(callsResponse.data);
        setLeads(leadsResponse.data);
        setCampaigns(campaignResponse.data);
      } catch (error) {
        console.error("Failed to load call history:", error);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  function leadInfo(id) {
    return leads.find((lead) => lead.id === id);
  }

  function campaignName(id) {
    const campaign = campaigns.find((campaign) => campaign.id === id);
    return campaign?.name || `Campaign ${id}`;
  }

  function formatDate(value) {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Call History</h1>
          <p>Track call simulations and call outcomes</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="campaign-summary">
        <div className="summary-card">
          <PhoneCall size={20} />
          <span>Total Records</span>
          <strong>{calls.length}</strong>
        </div>

        <div className="summary-card">
          <span>Simulations</span>
          <strong>
            {calls.filter((call) => call.status === "simulated").length}
          </strong>
        </div>

        <div className="summary-card">
          <span>Completed</span>
          <strong>
            {calls.filter((call) => call.status === "completed").length}
          </strong>
        </div>
      </div>

      {/* Call History Table */}
      <div className="panel table-panel">
        {loading ? (
          <div className="loading-state">Loading call records...</div>
        ) : calls.length === 0 ? (
          <div className="empty-state">
            <PhoneCall size={35} />
            <h3>No call records yet</h3>
            <p>Calls and simulations will appear here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Outcome</th>
                  <th>Duration</th>
                  <th>Date</th>
                  <th>Transcript</th>
                </tr>
              </thead>

              <tbody>
                {calls.map((call) => {
                  const lead = leadInfo(call.lead_id);

                  return (
                    <tr key={call.id}>
                      <td>
                        <strong>
                          {lead?.name || `Lead #${call.lead_id}`}
                        </strong>
                        <small className="table-subtext">
                          {lead?.phone}
                        </small>
                      </td>

                      <td>{campaignName(call.campaign_id)}</td>

                      <td>
                        <StatusBadge status={call.status} />
                      </td>

                      <td>{call.outcome || "—"}</td>

                      <td>
                        <Clock size={14} className="inline-icon" />
                        {call.duration_seconds || 0}s
                      </td>

                      <td>{formatDate(call.created_at)}</td>

                      <td>
                        <button
                          className="secondary-button small"
                          onClick={() => setSelectedCall(call)}
                        >
                          <FileText size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transcript Modal */}
      {selectedCall && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedCall(null)}
        >
          <div
            className="modal transcript-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Call Transcript</h2>
                <p>Call ID #{selectedCall.id}</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedCall(null)}
              >
                ×
              </button>
            </div>

            <div className="transcript-box">
              {selectedCall.transcript || "No transcript available."}
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={() => setSelectedCall(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}