import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import { getUser } from "../services/auth";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function UserDashboard() {

  const user = getUser();

  const [data, setData] = useState({
    total_leads: 0,
    total_followups: 0,
    demo_needed: 0,
    conversions: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {

      const res = await fetch(
        `http://localhost:5000/api/user-dashboard/${user.id}`
      );

      const result = await res.json();

      if (result.success) {
        setData(result.data);
      }

      setLoading(false);

    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  // =========================
  // CHART DATA
  // =========================

  const doughnutData = {
    labels: ["Leads", "Followups", "Demo Needed", "Conversions"],
    datasets: [
      {
        data: [
          data.total_leads,
          data.total_followups,
          data.demo_needed,
          data.conversions
        ],
        backgroundColor: [
          "#0d6efd",
          "#198754",
          "#ffc107",
          "#dc3545"
        ],
        borderWidth: 1
      }
    ]
  };

  const barData = {
    labels: ["Leads", "Followups", "Demo", "Conversions"],
    datasets: [
      {
        label: "Count",
        data: [
          data.total_leads,
          data.total_followups,
          data.demo_needed,
          data.conversions
        ],
        backgroundColor: "#0d6efd"
      }
    ]
  };

  if (loading) {
    return (
      <Layout>
        <div className="container-fluid p-3">
          <h4>Loading Dashboard...</h4>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-fluid p-3">

        {/* HEADER */}
        <h2 className="mb-4">User Dashboard</h2>

        {/* KPI CARDS */}
        <div className="row">

          <div className="col-md-3 mb-3">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6>Total Leads</h6>
                <h3 className="text-primary">{data.total_leads}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 mb-3">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6>Followups</h6>
                <h3 className="text-success">{data.total_followups}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 mb-3">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6>Demo Needed</h6>
                <h3 className="text-warning">{data.demo_needed}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 mb-3">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6>Conversions</h6>
                <h3 className="text-danger">{data.conversions}</h3>
              </div>
            </div>
          </div>

        </div>
        <div className="row mt-4">

  <div className="col-12">
    <div className="card shadow-sm border-0">

      <div className="card-body">

        <div className="d-flex justify-content-between align-items-center mb-3">

          <h5 className="mb-0">
            🔔 Today Followups
          </h5>

          <span className="badge bg-primary">
            {data.today_followups.length} Leads
          </span>

        </div>

        <div className="table-responsive">

          <table className="table table-hover align-middle">

            <thead className="table-light">
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>Followup Date</th>
                <th>Comment</th>
              </tr>
            </thead>

            <tbody>

              {data.today_followups.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    No followups scheduled for today
                  </td>
                </tr>
              ) : (
                data.today_followups.map((item, index) => (
                  <tr key={index}>
                    <td className="fw-semibold">
                      {item.student_name}
                    </td>
                    <td>{item.phone}</td>
                    <td>
                      <span className="badge bg-warning text-dark">
                        {item.followup_date}
                      </span>
                    </td>
                    <td>{item.comment || "-"}</td>
                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  </div>

</div>

        {/* CHARTS */}
        <div className="row mt-4">

          {/* Doughnut Chart */}
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Overview</h5>
                <Doughnut data={doughnutData} />
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Performance</h5>
                <Bar data={barData} />
              </div>
            </div>
          </div>

        </div>

      </div>
    </Layout>
  );
}

export default UserDashboard;