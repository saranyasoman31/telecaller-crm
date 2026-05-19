import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  setToken,
  getToken,
  setUser
} from "../services/auth";

function Login() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: true,
  });

  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {

    if (getToken()) {
      navigate("/dashboard");
    }

  }, []);

  // =========================
  // HANDLE CHANGE
  // =========================

  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    });

  };

  // =========================
  // LOGIN
  // =========================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!form.email.trim()) {
      alert("Email is required");
      return;
    }

    if (!form.password.trim()) {
      alert("Password is required");
      return;
    }

    try {

      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (data.success) {

        setToken(data.token);

        setUser(data.user);

        // ROLE BASED REDIRECT
        if (
          data.user.role?.toLowerCase() === "admin"
        ) {

          navigate("/dashboard");

        } else {

          navigate("/user-dashboard");

        }

      } else {

        alert(
          data.message ||
          data.msg ||
          "Login failed"
        );

      }

    } catch (err) {

      console.error(err);

      alert("Server error");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div
  className="min-vh-100 d-flex align-items-center"
  style={{
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
  }}
>

  <div className="container">
    <div className="row justify-content-center">

      <div className="col-xl-10">

        <div
          className="card border-0 shadow-lg overflow-hidden"
          style={{ borderRadius: "18px" }}
        >

          <div className="row g-0">

            {/* LEFT PANEL (COMPACT) */}
            <div
  className="col-md-5 d-none d-md-flex flex-column justify-content-center text-white p-4"
  style={{
    background: "linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)"
  }}
>

  {/* LOGO */}
  

  {/* TITLE */}
  <h2 className="fw-bold mb-2" style={{ fontSize: "30px" }}>
    Smart Lead Management
  </h2>

  <p className="mb-4" style={{ fontSize: "13px", opacity: 0.85 }}>
    Manage leads, followups, and conversions in one unified system.
  </p>

  {/* FEATURE CARDS (IMPORTANT IMPROVEMENT) */}
  <div className="d-flex flex-column gap-3">

    <div className="d-flex align-items-center gap-3 p-2"
      style={{
        background: "rgba(255,255,255,0.08)",
        borderRadius: 10
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#22c55e"
        }}
      ></div>
      <span style={{ fontSize: "13px" }}>
        Track Leads in Real Time
      </span>
    </div>

    <div className="d-flex align-items-center gap-3 p-2"
      style={{
        background: "rgba(255,255,255,0.08)",
        borderRadius: 10
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#f59e0b"
        }}
      ></div>
      <span style={{ fontSize: "13px" }}>
        Automated Followup Tracking
      </span>
    </div>

    <div className="d-flex align-items-center gap-3 p-2"
      style={{
        background: "rgba(255,255,255,0.08)",
        borderRadius: 10
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#3b82f6"
        }}
      ></div>
      <span style={{ fontSize: "13px" }}>
        Conversion Analytics Dashboard
      </span>
    </div>

  </div>

  
  

</div>

            {/* RIGHT PANEL (COMPACT FORM) */}
            <div className="col-md-7 bg-white d-flex align-items-center">

  <div className="w-100 px-4 py-4" style={{ maxWidth: "440px", margin: "0 auto" }}>

    {/* HEADER */}
    <div className="mb-3">
      

      <h3 className="fw-bold mb-1" style={{ fontSize: "28px" }}>
        Sign in
      </h3>

      <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
        Enter your credentials to continue
      </p>
    </div>

    {/* CARD WRAPPER (IMPORTANT IMPROVEMENT) */}
    <form onSubmit={handleSubmit}>
    <div
      className="p-3"
      style={{
        background: "#f8fafc",
        borderRadius: "14px",
        border: "1px solid #e2e8f0"
      }}
    >

      {/* EMAIL */}
      <div className="mb-3">
        <label className="form-label fw-semibold" style={{ fontSize: "13px" }}>
          Email
        </label>

        <input
          type="email"
          className="form-control border-0"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter email"
          style={{
            height: "44px",
            borderRadius: "10px",
            background: "white"
          }}
        />
      </div>

      {/* PASSWORD */}
      <div className="mb-3">
        <label className="form-label fw-semibold" style={{ fontSize: "13px" }}>
          Password
        </label>

        <input
          type="password"
          className="form-control border-0"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter password"
          style={{
            height: "44px",
            borderRadius: "10px",
            background: "white"
          }}
        />
      </div>

      {/* OPTIONS */}
      <div className="d-flex justify-content-between align-items-center mb-3">

        <div className="form-check">
          <input
            className="form-check-input"
            type="checkbox"
            name="remember"
            checked={form.remember}
            onChange={handleChange}
          />
          <label className="form-check-label" style={{ fontSize: "13px" }}>
            Remember me
          </label>
        </div>

        

      </div>

      {/* BUTTON */}
      <button
        type="submit"
        disabled={loading}
        className="btn w-100 text-white fw-semibold"
        style={{
          height: "44px",
          borderRadius: "10px",
          fontSize: "14px",
          background: "linear-gradient(135deg,#2563eb,#7c3aed)",
          border: "none"
        }}
      >
        {loading ? "Signing in..." : "Login"}
      </button>

    </div>
</form>

    {/* FOOTER */}
    <div className="text-center mt-3">
      <small className="text-muted">
        © 2026 Lead Management System
      </small>
    </div>

  </div>
</div>

          </div>

        </div>

      </div>

    </div>
  </div>
</div>

  );

}

export default Login;