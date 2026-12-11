import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  MapPin,
  Upload,
} from "lucide-react";
import { campaignAPI, leadAPI } from "../services/api";
import StatusBadge from "../components/StatusBadge";

export default function CampaignDetails() {
  const params = useParams();
  const campaignId = Number(params.campaignId || params.id);

  const [campaign, setCampaign] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCampaignDetails() {
      try {
        const [campaignResponse, leadsResponse] = await Promise.all([
          campaignAPI.get(campaignId),
          leadAPI.list({ campaign_id: campaignId }),
        ]);

        setCampaign(campaignResponse.data);
        setLeads(leadsResponse.data);
      } catch (error) {
        setCampaign(null);
      } finally {
        setLoading(false);
      }
    }

    loadCampaignDetails();
  }, [campaignId]);

  if (loading) {
    return <div className="loading-state">Loading campaign...</div>;
  }

  if (!campaign) {
    return (
      <div className="panel empty-state">
        <h3>Campaign not found</h3>

        <Link to="/campaigns" className="secondary-button">
          Back to campaigns
        </Link>
      </div>
    );
  }

  const interestedCount = leads.filter(
    (lead) => lead.status === "interested"
  ).length;

  const callbackCount = leads.filter(
    (lead) => lead.status === "callback"
  ).length;

  const notInterestedCount = leads.filter(
    (lead) => lead.status === "not_interested"
  ).length;

  return (
    <div>
      {/* Back Navigation */}
      <Link to="/campaigns" className="back-link">
        <ArrowLeft size={16} />
        Back to campaigns
      </Link>

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>{campaign.name}</h1>
          <p>Campaign details and leads overview</p>
        </div>

        <StatusBadge status={campaign.status} />
      </div>

      {/* Lead Statistics */}
      <div className="stats-grid">
        <div className="summary-card">
          <Users size={20} />
          <span>Total Leads</span>
          <strong>{leads.length}</strong>
        </div>

        <div className="summary-card">
          <span>Interested</span>
          <strong>{interestedCount}</strong>
        </div>

        <div className="summary-card">
          <span>Callbacks</span>
          <strong>{callbackCount}</strong>
        </div>

        <div className="summary-card">
          <span>Not Interested</span>
          <strong>{notInterestedCount}</strong>
        </div>
      </div>

      {/* Campaign Information */}
      <div className="panel campaign-detail-panel">
        <h3>Campaign Information</h3>

        <div className="detail-grid">
          <div>
            <span>Location</span>
            <strong>
              <MapPin size={16} />
              {campaign.property_location || "Not specified"}
            </strong>
          </div>

          <div>
            <span>Property Type</span>
            <strong>
              {campaign.property_type || "Not specified"}
            </strong>
          </div>

          <div>
            <span>Budget</span>
            <strong>{campaign.budget || "Not specified"}</strong>
          </div>

          <div>
            <span>Details</span>
            <strong>
              {campaign.property_details || "Not specified"}
            </strong>
          </div>
        </div>

        <Link
          to={`/upload?campaign=${campaign.id}`}
          className="primary-button"
        >
          <Upload size={17} />
          Upload Leads
        </Link>
      </div>

      {/* Campaign Leads Table */}
      <div className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h3>Campaign Leads</h3>
            <p>Leads associated with this campaign</p>
          </div>
        </div>

        {leads.length === 0 ? (
          <div className="empty-state">
            <Users size={32} />
            <p>No leads uploaded to this campaign.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Consent</th>
                  <th>Status</th>
                  <th>Attempts</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>{lead.name || "Unnamed"}</td>
                    <td>{lead.phone}</td>

                    <td>
                      <StatusBadge status={lead.consent_status} />
                    </td>

                    <td>
                      <StatusBadge status={lead.status} />
                    </td>

                    <td>{lead.call_attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}