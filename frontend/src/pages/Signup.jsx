import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ArrowRight } from "lucide-react";
import { authAPI } from "../services/api";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.register({
        full_name: fullName,
        email: email,
        password: password,
        phone: phone || undefined,
      });

      const userData = response.data.user;

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("user", JSON.stringify(userData));

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-icon">
          <Building2 size={24} />
        </div>
        <span>
          Sales <b>Man</b>
        </span>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <div className="auth-symbol">✦</div>
          <h1>Create your account</h1>
          <p>Start managing property leads intelligently</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSignup}>
          <label>Full name</label>
          <input
            type="text"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <label>Email address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Phone number</label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="At least 8 characters"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <div className="auth-footer">
        AI-powered real estate lead intelligence
      </div>
    </div>
  );
}