import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Megaphone,
  MapPin,
  Eye,
  Play,
  Pause,
  Trash2,
} from "lucide-react";
import { campaignAPI } from "../services/api";
import StatusBadge from "../components/StatusBadge";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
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

  // Fetch all campaigns from backend
  async function loadCampaigns() {
    try {
      const response = await campaignAPI.list();
      setCampaigns(response.data);
    } catch (err) {
      setError("Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  // Create a new campaign
async function createCampaign(e) {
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
  } catch (err) {
    const detail = err.response?.data?.detail;
    setError(
      typeof detail === "object"
        ? detail?.message || "Campaign creation failed."
        : detail || "Campaign creation failed."
    );
  }
}

  // Pause or resume campaign
async function changeStatus(campaign) {
  const newStatus =
    campaign.status === "paused" ? "running" : "paused";

  try {
    await campaignAPI.updateStatus(campaign.id, newStatus);
    await loadCampaigns();
  } catch (err) {
    const detail = err.response?.data?.detail;
    setError(
      typeof detail === "object"
        ? detail?.message || "Status update failed."
        : detail || "Status update failed."
    );
  }
}

  // Delete campaign
  async function deleteCampaign(id) {
    const confirmed = window.confirm(
      "Delete this campaign and its associated leads?"
    );

    if (!confirmed) return;

    try {
      await campaignAPI.delete(id);
      await loadCampaigns();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
          typeof detail === "object"
          ? detail?.message || "Delete failed."
          : detail || "Delete failed."
      );
    }
  }

  // Update a form field
  function handleFormChange(e) {
    const { name, value } = e.target;

    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  }

  const runningCount = campaigns.filter(
    (campaign) => campaign.status === "running"
  ).length;

  const pausedCount = campaigns.filter(
    (campaign) => campaign.status === "paused"
  ).length;

  const draftCount = campaigns.filter(
    (campaign) => campaign.status === "draft"
  ).length;

  return (
    <div>
      {/* Page Header */}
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

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Campaign Summary */}
      <div className="campaign-summary">
        <div className="summary-card">
          <span>Total Campaigns</span>
          <strong>{campaigns.length}</strong>
        </div>

        <div className="summary-card">
          <span>Running</span>
          <strong>{runningCount}</strong>
        </div>

        <div className="summary-card">
          <span>Paused</span>
          <strong>{pausedCount}</strong>
        </div>

        <div className="summary-card">
          <span>Drafts</span>
          <strong>{draftCount}</strong>
        </div>
      </div>

      {/* Campaign List */}
      {loading ? (
        <div className="loading-state">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="panel empty-state">
          <Megaphone size={40} />

          <h3>Start your first campaign</h3>

          <p>
            Create a property campaign and upload your consented leads.
          </p>

          <button
            className="primary-button"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={17} />
            Create Campaign
          </button>
        </div>
      ) : (
        <div className="campaign-grid">
          {campaigns.map((campaign) => (
            <div className="campaign-card" key={campaign.id}>
              {/* Card Header */}
              <div className="campaign-card-top">
                <div className="campaign-card-icon">
                  <Megaphone size={21} />
                </div>

                <StatusBadge status={campaign.status} />
              </div>

              {/* Campaign Name */}
              <h3>{campaign.name}</h3>

              {/* Location */}
              <div className="campaign-meta">
                <MapPin size={15} />
                {campaign.property_location ||
                  "Location not specified"}
              </div>

              {/* Property Type */}
              <div className="campaign-property">
                <span>Property type</span>
                <strong>
                  {campaign.property_type || "Not specified"}
                </strong>
              </div>

              {/* Budget */}
              <div className="campaign-property">
                <span>Budget</span>
                <strong>{campaign.budget || "Not specified"}</strong>
              </div>

              {/* Actions */}
              <div className="campaign-actions">
                <Link
                  to={`/campaigns/${campaign.id}`}
                  className="secondary-button"
                >
                  <Eye size={16} />
                  View
                </Link>

                {campaign.status !== "completed" && (
                  <button
                    className="secondary-button"
                    onClick={() => changeStatus(campaign)}
                  >
                    {campaign.status === "paused" ? (
                      <>
                        <Play size={16} />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause size={16} />
                        Pause
                      </>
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

      {/* Create Campaign Modal */}
      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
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

            {/* Campaign Form */}
            <form onSubmit={createCampaign}>
              <label>Campaign Name *</label>

              <input
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="Delhi Residential Campaign"
                required
              />

              <label>Property Location</label>

              <input
                name="property_location"
                value={form.property_location}
                onChange={handleFormChange}
                placeholder="Delhi, Gurgaon, Noida..."
              />

              <label>Property Type</label>

              <select
                name="property_type"
                value={form.property_type}
                onChange={handleFormChange}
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
                name="property_details"
                value={form.property_details}
                onChange={handleFormChange}
                placeholder="Describe your property..."
                rows={3}
              />

              <label>Budget Range</label>

              <input
                name="budget"
                value={form.budget}
                onChange={handleFormChange}
                placeholder="₹50 lakh - ₹1 crore"
              />

              {/* Modal Buttons */}
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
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