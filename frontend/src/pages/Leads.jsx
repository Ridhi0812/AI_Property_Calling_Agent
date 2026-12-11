import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  Play,
  Phone,
  ShieldBan,
} from "lucide-react";
import { leadAPI, campaignAPI, callAPI } from "../services/api";
import StatusBadge from "../components/StatusBadge";

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [campaignFilter, setCampaignFilter] = useState("");

  const [selectedLead, setSelectedLead] = useState(null);
  const [message, setMessage] = useState("");

  // Fetch leads and campaigns
  async function load() {
    try {
      const [leadResponse, campaignResponse] = await Promise.all([
        leadAPI.list(),
        campaignAPI.list(),
      ]);

      setLeads(leadResponse.data);
      setCampaigns(campaignResponse.data);
    } catch (error) {
      setMessage("Failed to load leads.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Search and filters
  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch = `${lead.name || ""} ${lead.phone}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        !statusFilter || lead.status === statusFilter;

      const matchesCampaign =
        !campaignFilter ||
        String(lead.campaign_id) === campaignFilter;

      return matchesSearch && matchesStatus && matchesCampaign;
    });
  }, [leads, search, statusFilter, campaignFilter]);

  // Simulate a call (no real call)
  async function simulate(lead) {
    if (
      lead.consent_status !== "consented" ||
      lead.do_not_call
    ) {
      setMessage("This lead is not eligible for simulation.");
      return;
    }

    const confirmed = window.confirm(
      "Run a simulation only? No real phone call will be placed."
    );

    if (!confirmed) return;

    try {
      const response = await callAPI.simulate(lead.id);
      setMessage(response.data.message);

      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.detail || "Simulation failed."
      );
    }
  }

  // Opt out / add to Do Not Call list
  async function optOut(lead) {
    const confirmed = window.confirm(
      `Mark ${lead.phone} as Do Not Call?`
    );

    if (!confirmed) return;

    try {
      const response = await leadAPI.optOut(lead.id);

      setMessage(response.data.message || "Lead added to DNC.");
      setSelectedLead(null);

      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.detail || "Opt-out failed."
      );
    }
  }

  // Get campaign name
  function campaignName(id) {
    const campaign = campaigns.find((c) => c.id === id);
    return campaign?.name || `Campaign ${id}`;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Leads</h1>
          <p>Manage and qualify your property prospects</p>
        </div>
      </div>

      {/* Feedback Message */}
      {message && (
        <div className="info-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {/* Leads Table Panel */}
      <div className="panel table-panel">
        {/* Filters */}
        <div className="filter-bar">
          <div className="search-input">
            <Search size={17} />

            <input
              placeholder="Search name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-select">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="interested">Interested</option>
              <option value="qualified">Qualified</option>
              <option value="not_interested">Not Interested</option>
              <option value="callback">Callback</option>
              <option value="unreachable">Unreachable</option>
              <option value="do_not_call">Do Not Call</option>
            </select>
          </div>

          <select
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
          >
            <option value="">All Campaigns</option>

            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </select>
        </div>

        {/* Loading and Empty States */}
        {loading ? (
          <div className="loading-state">Loading leads...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Search size={30} />
            <p>No leads match your filters.</p>
          </div>
        ) : (
          /* Leads Table */
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Phone</th>
                  <th>Campaign</th>
                  <th>Consent</th>
                  <th>Status</th>
                  <th>Attempts</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <strong>
                        {lead.name || "Unnamed Lead"}
                      </strong>
                    </td>

                    <td>{lead.phone}</td>

                    <td>
                      {campaignName(lead.campaign_id)}
                    </td>

                    <td>
                      <StatusBadge
                        status={lead.consent_status}
                      />
                    </td>

                    <td>
                      <StatusBadge status={lead.status} />
                    </td>

                    <td>{lead.call_attempts}</td>

                    <td>
                      <div className="table-actions">
                        {/* View Lead */}
                        <button
                          className="icon-button"
                          title="View details"
                          onClick={() => setSelectedLead(lead)}
                        >
                          <Eye size={17} />
                        </button>

                        {/* Simulation */}
                        <button
                          className="icon-button"
                          title="Simulation"
                          disabled={
                            lead.consent_status !== "consented" ||
                            lead.do_not_call
                          }
                          onClick={() => simulate(lead)}
                        >
                          <Play size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-heading">
              <div>
                <h2>
                  {selectedLead.name || "Lead Details"}
                </h2>

                <p>{selectedLead.phone}</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedLead(null)}
              >
                ×
              </button>
            </div>

            {/* Lead Information */}
            <div className="lead-detail-grid">
              <div>
                <span>Budget</span>
                <strong>{selectedLead.budget || "—"}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>
                  {selectedLead.preferred_location || "—"}
                </strong>
              </div>

              <div>
                <span>Property</span>
                <strong>
                  {selectedLead.property_type || "—"}
                </strong>
              </div>

              <div>
                <span>Required Sqft</span>
                <strong>
                  {selectedLead.required_sqft || "—"}
                </strong>
              </div>

              <div>
                <span>Timeline</span>
                <strong>
                  {selectedLead.buying_timeline || "—"}
                </strong>
              </div>

              <div>
                <span>Purpose</span>
                <strong>
                  {selectedLead.purpose || "—"}
                </strong>
              </div>
            </div>

            {/* Consent and Status */}
            <div className="detail-status-row">
              <span>Consent</span>

              <StatusBadge
                status={selectedLead.consent_status}
              />

              <span>Status</span>

              <StatusBadge status={selectedLead.status} />
            </div>

            {/* Modal Actions */}
            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={() => simulate(selectedLead)}
                disabled={
                  selectedLead.consent_status !== "consented" ||
                  selectedLead.do_not_call
                }
              >
                <Phone size={16} />
                Simulate Call
              </button>

              <button
                className="danger-button"
                onClick={() => optOut(selectedLead)}
              >
                <ShieldBan size={16} />
                Opt Out / DNC
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}