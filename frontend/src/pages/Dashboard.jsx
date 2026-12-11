import { useEffect, useState } from "react";
import {
  Plus,
  Megaphone,
  Users,
  PhoneCall,
  Target,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Link } from "react-router-dom";

import { dashboardAPI, campaignAPI } from "../services/api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

const COLORS = ["#7357ef", "#38bdf8", "#f59e0b", "#e5e7eb"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [statsResponse, campaignResponse] = await Promise.all([
          dashboardAPI.stats(),
          campaignAPI.list(),
        ]);

        setStats(statsResponse.data);
        setCampaigns(campaignResponse.data);
      } catch (err) {
  const detail = err.response?.data?.detail;

  setError(
    typeof detail === "object"
      ? detail?.message || "Unable to load dashboard"
      : detail || "Unable to load dashboard"
  );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const callData = [
    {
      name: "Interested",
      value: stats?.interested || 0,
    },
    {
      name: "Not Interested",
      value: stats?.not_interested || 0,
    },
    {
      name: "Callbacks",
      value: stats?.callbacks || 0,
    },
    {
      name: "Pending",
      value: stats?.pending || 0,
    },
  ];

  const totalOutcomes = callData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your property lead overview.</p>
        </div>

        <Link to="/campaigns" className="primary-button">
          <Plus size={17} />
          New campaign
        </Link>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Loading State */}
      {loading ? (
        <div className="loading-state">Loading dashboard...</div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="stats-grid">
            <StatCard
              title="Total Campaigns"
              value={stats?.campaigns ?? 0}
              subtitle="Your campaigns"
              icon={<Megaphone size={20} />}
              color="purple"
            />

            <StatCard
              title="Total Leads"
              value={stats?.total_leads ?? 0}
              subtitle="Uploaded leads"
              icon={<Users size={20} />}
              color="blue"
            />

            <StatCard
              title="Total Calls"
              value={stats?.calls ?? 0}
              subtitle="Call records"
              icon={<PhoneCall size={20} />}
              color="green"
            />

            <StatCard
              title="Interested Leads"
              value={stats?.interested ?? 0}
              subtitle="Interested prospects"
              icon={<Target size={20} />}
              color="orange"
            />
          </div>

          {/* Dashboard Charts */}
          <div className="dashboard-grid">
            {/* Lead Overview Area Chart */}
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Lead Overview</h3>
                  <p>Current lead outcome distribution</p>
                </div>
              </div>

              <div className="chart-container">
                {totalOutcomes === 0 ? (
                  <div className="empty-chart">
                    <Target size={35} />
                    <p>Lead data will appear here</p>
                    <span>Upload leads to get started</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={270}>
                    <AreaChart data={callData}>
                      <defs>
                        <linearGradient
                          id="leadGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#7357ef"
                            stopOpacity={0.25}
                          />
                          <stop
                            offset="100%"
                            stopColor="#7357ef"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#eef0f5"
                      />

                      <XAxis dataKey="name" />

                      <YAxis allowDecimals={false} />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#7357ef"
                        fill="url(#leadGradient)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Lead Status Pie Chart */}
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Lead Status</h3>
                  <p>Lead classification</p>
                </div>
              </div>

              <div className="chart-container">
                {totalOutcomes === 0 ? (
                  <div className="empty-chart">
                    <Users size={35} />
                    <p>No lead data yet</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={callData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={90}
                        paddingAngle={3}
                      >
                        {callData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Chart Legend */}
              <div className="chart-legend">
                {callData.map((item, index) => (
                  <div key={item.name}>
                    <span
                      className="legend-dot"
                      style={{ background: COLORS[index] }}
                    />
                    {item.name}
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Campaigns */}
          <div className="panel table-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Campaigns</h3>
                <p>Your latest property campaigns</p>
              </div>

              <Link to="/campaigns" className="text-link">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            {/* Empty Campaign State */}
            {campaigns.length === 0 ? (
              <div className="empty-state">
                <Megaphone size={35} />
                <h3>No campaigns created</h3>
                <p>Create your first campaign to get started.</p>

                <Link to="/campaigns" className="primary-button">
                  Create Campaign
                </Link>
              </div>
            ) : (
              /* Campaign Table */
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Location</th>
                      <th>Property Type</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {campaigns.slice(0, 5).map((campaign) => (
                      <tr key={campaign.id}>
                        <td>
                          <strong>{campaign.name}</strong>
                        </td>

                        <td>{campaign.property_location || "—"}</td>

                        <td>{campaign.property_type || "—"}</td>

                        <td>
                          <StatusBadge status={campaign.status} />
                        </td>

                        <td>
                          <Link
                            to={`/campaigns/${campaign.id}`}
                            className="table-link"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}