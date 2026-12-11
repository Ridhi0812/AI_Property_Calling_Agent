
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Megaphone,
  MapPin,
  Trash2,
  Pause,
  Play,
  Eye,
} from "lucide-react";

import { campaignAPI } from "../services/api";
import type { Campaign } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    property_location: "",
    property_type: "Residential",
    property_details: "",
    budget: "",
  });

  async function loadCampaigns() {
    try {
      const response = await campaignAPI.list();
      setCampaigns(response.data);
    } catch {
      setError("Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  async function createCampaign(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await campaignAPI.create(form);
      setModalOpen(false);

      setForm({
        name: "",
        property_location: "",
        property_type: "Residential",
        property_details: "",
        budget: "",
      });

      await loadCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Campaign creation failed.");
    }
  }

  async function changeStatus(campaign: Campaign) {
    const newStatus = campaign.status === "paused" ? "running" : "paused";

    try {
      await campaignAPI.updateStatus(campaign.id, newStatus);
      await loadCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Status update failed.");
    }
  }

  async function deleteCampaign(id: number) {
    if (!window.confirm("Delete this campaign and its associated leads?")) {
      return;
    }

    try {
      await campaignAPI.delete(id);
      await loadCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Delete failed.");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Campaigns</h1>
          <p>Manage your property outreach campaigns</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setModalOpen(true)}
        >
          <Plus size={17} />
          Create Campaign
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="campaign-summary">
        <div className="summary-card">
          <span>Total Campaigns</span>
          <strong>{campaigns.length}</strong>
        </div>

        <div className="summary-card">
          <span>Running</span>
          <strong>
            {campaigns.filter((c) => c.status === "running").length}
          </strong>
        </div>

        <div className="summary-card">
          <span>Paused</span>
          <strong>
            {campaigns.filter((c) => c.status === "paused").length}
          </strong>
        </div>

        <div className="summary-card">
          <span>Drafts</span>
          <strong>
            {campaigns.filter((c) => c.status === "draft").length}
          </strong>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="panel empty-state">
          <Megaphone size={40} />
          <h3>Start your first campaign</h3>
          <p>Create a property campaign and upload your consented leads.</p>
          <button
            className="primary-button"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={17} /> Create Campaign
          </button>
        </div>
      ) : (
        <div className="campaign-grid">
          {campaigns.map((campaign) => (
            <div className="campaign-card" key={campaign.id}>
              <div className="campaign-card-top">
                <div className="campaign-card-icon">
                  <Megaphone size={21} />
                </div>

                <StatusBadge status={campaign.status} />
              </div>

              <h3>{campaign.name}</h3>

              <div className="campaign-meta">
                <MapPin size={15} />
                {campaign.property_location || "Location not specified"}
              </div>

              <div className="campaign-property">
                <span>Property type</span>
                <strong>{campaign.property_type || "Not specified"}</strong>
              </div>

              <div className="campaign-property">
                <span>Budget</span>
                <strong>{campaign.budget || "Not specified"}</strong>
              </div>

              <div className="campaign-actions">
                <Link
                  to={`/campaigns/${campaign.id}`}
                  className="secondary-button"
                >
                  <Eye size={16} /> View
                </Link>

                {campaign.status !== "completed" && (
                  <button
                    className="secondary-button"
                    onClick={() => changeStatus(campaign)}
                  >
                    {campaign.status === "paused" ? (
                      <><Play size={16} /> Resume</>
                    ) : (
                      <><Pause size={16} /> Pause</>
                    )}
                  </button>
                )}

                <button
                  className="icon-button danger-icon"
                  onClick={() => deleteCampaign(campaign.id)}
                  title="Delete campaign"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Create Campaign</h2>
                <p>Define your property campaign details</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={createCampaign}>
              <label>Campaign Name *</label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Delhi Residential Campaign"
                required
              />

              <label>Property Location</label>
              <input
                value={form.property_location}
                onChange={(e) =>
                  setForm({ ...form, property_location: e.target.value })
                }
                placeholder="Delhi, Gurgaon, Noida..."
              />

              <label>Property Type</label>
              <select
                value={form.property_type}
                onChange={(e) =>
                  setForm({ ...form, property_type: e.target.value })
                }
              >
                <option>Residential</option>
                <option>Commercial</option>
                <option>Plot</option>
                <option>Apartment</option>
                <option>Villa</option>
                <option>Independent House</option>
              </select>

              <label>Property Details</label>
              <textarea
                value={form.property_details}
                onChange={(e) =>
                  setForm({ ...form, property_details: e.target.value })
                }
                placeholder="Describe your property..."
                rows={3}
              />

              <label>Budget Range</label>
              <input
                value={form.budget}
                onChange={(e) =>
                  setForm({ ...form, budget: e.target.value })
                }
                placeholder="₹50 lakh - ₹1 crore"
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
