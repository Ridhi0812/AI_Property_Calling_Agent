import { useEffect, useState } from "react";
import { ShieldCheck, ShieldBan, Search } from "lucide-react";
import { leadAPI } from "../services/api";

export default function Suppression() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    leadAPI
      .suppressionList()
      .then((response) => {
        setRecords(response.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail || "Unable to load suppression list."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filtered = records.filter((record) =>
    `${record.phone || ""} ${record.reason || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Suppression List</h1>
          <p>Contacts excluded from future calling</p>
        </div>

        <div className="suppression-count">
          <ShieldCheck size={18} />
          {records.length} Protected Contacts
        </div>
      </div>

      {/* DNC Protection Notice */}
      <div className="consent-notice">
        <ShieldBan size={20} />
        <div>
          <strong>Do Not Call protection</strong>
          <p>
            Numbers listed here should remain excluded from calling.
            Opt-out requests must be respected.
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Suppression Table */}
      <div className="panel table-panel">
        <div className="filter-bar">
          <div className="search-input">
            <Search size={17} />
            <input
              placeholder="Search phone or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            Loading suppression records...
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <ShieldCheck size={35} />
            <h3>No suppression records</h3>
            <p>Opted-out contacts will be listed here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Phone Number</th>
                  <th>Reason</th>
                  <th>Created</th>
                  <th>Protection</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.phone}</strong>
                    </td>

                    <td>{record.reason || "Customer opted out"}</td>

                    <td>
                      {record.created_at
                        ? new Date(record.created_at).toLocaleString()
                        : "—"}
                    </td>

                    <td>
                      <span className="status-badge badge-success">
                        <ShieldCheck size={13} />
                        Protected
                      </span>
                    </td>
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