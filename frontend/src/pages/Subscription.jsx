
import { useEffect, useState } from "react";
import {
  CreditCard,
  CalendarDays,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { authAPI } from "../services/api";

export default function Subscription() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    authAPI
      .subscription()
      .then((response) => {
        setSubscription(response.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail?.message ||
          "Unable to load subscription details."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <div className="loading-state">Loading subscription...</div>;
  }

  if (error) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1>Subscription</h1>
            <p>Manage your subscription and billing details</p>
          </div>
        </div>
        <div className="info-message">{error}</div>
      </div>
    );
  }

  const isTrial = subscription?.subscription_status === "trial";
  const isActive = subscription?.subscription_status === "active";
  const isExpired = !subscription?.is_access_active;

  const statusLabel = isExpired
    ? "Expired"
    : isTrial
    ? "Free Trial"
    : isActive
    ? "Active"
    : "Subscription Required";

  const progress = isTrial
    ? Math.min(
        100,
        Math.max(
          0,
          ((15 - subscription.days_remaining) / 15) * 100
        )
      )
    : isActive
    ? 100
    : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Subscription</h1>
          <p>Manage your plan and subscription details</p>
        </div>
      </div>

      {error && <div className="info-message">{error}</div>}

      <div className="settings-grid">
        <div className="panel settings-panel">
          <div className="settings-heading">
            <CreditCard size={20} />
            <div>
              <h3>Current Plan</h3>
              <p>Your subscription overview</p>
            </div>
          </div>

          <div className="subscription-status">
            <h2>
              {subscription.subscription_plan ||
                (isTrial ? "Free Trial" : "No Active Plan")}
            </h2>

            <span
              className={`subscription-badge ${
                isExpired ? "expired" : "active"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="subscription-days">
            <h1>{subscription.days_remaining}</h1>
            <p>Days Remaining</p>
          </div>

          <div className="subscription-progress">
            <div className="subscription-progress-track">
              <div
                className="subscription-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <small>
              {isExpired
                ? "Your access period has ended."
                : isTrial
                ? "Free trial progress"
                : "Your subscription is active."}
            </small>
          </div>
        </div>

        <div className="panel settings-panel">
          <div className="settings-heading">
            <CalendarDays size={20} />
            <div>
              <h3>Plan Details</h3>
              <p>Important subscription dates</p>
            </div>
          </div>

          <div className="subscription-detail">
            <span>Trial Start Date</span>
            <strong>{formatDate(subscription.trial_start_date)}</strong>
          </div>

          <div className="subscription-detail">
            <span>Trial Expiry Date</span>
            <strong>{formatDate(subscription.trial_end_date)}</strong>
          </div>

          <div className="subscription-detail">
            <span>Subscription Start</span>
            <strong>
              {formatDate(subscription.subscription_start_date)}
            </strong>
          </div>

          <div className="subscription-detail">
            <span>Subscription Expiry</span>
            <strong>
              {formatDate(subscription.subscription_end_date)}
            </strong>
          </div>
        </div>
      </div>

      <div className="panel subscription-message-panel">
        {isExpired ? (
          <>
            <AlertCircle size={22} />
            <div>
              <h3>Your access period has expired</h3>
              <p>
                Please choose a subscription plan to continue using
                campaigns, leads, uploads and calling features.
              </p>
            </div>
          </>
        ) : (
          <>
            <CheckCircle size={22} />
            <div>
              <h3>
                {isTrial
                  ? "Your free trial is active"
                  : "Your subscription is active"}
              </h3>
              <p>
                You currently have access to your subscription features.
                Check this page for your plan expiry details.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="panel settings-panel subscription-upgrade">
        <div className="settings-heading">
          <ShieldCheck size={20} />
          <div>
            <h3>Upgrade Your Plan</h3>
            <p>Subscription plans and payment options</p>
          </div>
        </div>

        <p className="settings-note">
          Paid plans and online payment functionality will be available
          after payment gateway integration.
        </p>

        <button className="secondary-button" disabled>
          <CreditCard size={16} />
          Upgrade Plan — Coming Soon
        </button>
      </div>
    </div>
  );
}
