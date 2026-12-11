import { useEffect, useState } from "react";
import { User, Phone, Shield, Save } from "lucide-react";
import { authAPI } from "../services/api";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    authAPI
      .me()
      .then((response) => {
        setUser(response.data);
        localStorage.setItem("user", JSON.stringify(response.data));
      })
      .catch(() => {
        setMessage("Unable to load user profile.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="loading-state">Loading settings...</div>;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and calling preferences</p>
        </div>
      </div>

      {message && <div className="info-message">{message}</div>}

      <div className="settings-grid">
        {/* Account Profile */}
        <div className="panel settings-panel">
          <div className="settings-heading">
            <User size={20} />
            <div>
              <h3>Account Profile</h3>
              <p>Your account information</p>
            </div>
          </div>

          <label>Full Name</label>
          <input value={user?.full_name || ""} disabled />

          <label>Email</label>
          <input value={user?.email || ""} disabled />

          <label>Phone</label>
          <input value={user?.phone || ""} disabled />

          <p className="settings-note">
            Profile editing will be enabled after the profile update API is
            implemented.
          </p>
        </div>

        {/* Human Transfer Number */}
        <div className="panel settings-panel">
          <div className="settings-heading">
            <Phone size={20} />
            <div>
              <h3>Human Transfer Number</h3>
              <p>Configure your verified number for agent transfers</p>
            </div>
          </div>

          <div className="consent-notice">
            <Shield size={18} />
            <div>
              <strong>Verification required</strong>
              <p>
                Human transfer settings will be activated when the backend
                verification and transfer features are implemented.
              </p>
            </div>
          </div>

          <label>Transfer Phone Number</label>
          <input type="tel" placeholder="+91 XXXXX XXXXX" disabled />

          <button className="secondary-button" disabled>
            <Save size={16} />
            Verification not available yet
          </button>
        </div>
      </div>
    </div>
  );
}