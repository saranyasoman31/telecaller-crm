import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import {
  Bar,
  Line,
  Doughnut
} from "react-chartjs-2";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler
);

function Dashboard() {

  const [dashboard, setDashboard] = useState({

    active_users: 0,
    total_leads: 0,
    upcoming_followups: 0,
    conversion_rate: 0,

    weekly_calls: [],
    monthly_growth: [],
    user_analysis: [],
    recent_followups: []

  });

  useEffect(() => {

    loadDashboard();

  }, []);

  const loadDashboard = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/admin-dashboard"
      );

      const data = await res.json();

      if (data.success) {

        setDashboard(data.data);

      }

    } catch (err) {

      console.log(err);

    }

  };

  // =========================
  // WEEKLY CALL PERFORMANCE
  // =========================

  const weeklyChart = {

    labels: dashboard.weekly_calls.map(
      item => item.day
    ),

    datasets: [
      {
        label: "Calls",

        data: dashboard.weekly_calls.map(
          item => item.total
        ),

        borderColor: "#0d6efd",

        backgroundColor: "rgba(13,110,253,0.15)",

        tension: 0.4,

        fill: true
      }
    ]
  };

  // =========================
  // MONTHLY LEAD GROWTH
  // =========================

  const monthlyChart = {

    labels: dashboard.monthly_growth.map(
      item => item.month
    ),

    datasets: [
      {
        label: "Leads",

        data: dashboard.monthly_growth.map(
          item => item.total
        ),

        backgroundColor: "#198754"
      }
    ]
  };

  // =========================
  // CONVERSION CHART
  // =========================

  const conversionChart = {

    labels: [
      "Converted",
      "Pending"
    ],

    datasets: [
      {
        data: [
          dashboard.conversion_rate,
          100 - dashboard.conversion_rate
        ],

        backgroundColor: [
          "#198754",
          "#dee2e6"
        ]
      }
    ]
  };

  return (

    <Layout>

      <div className="container-fluid p-3">

        {/* HEADER */}

        <div className="d-flex justify-content-between align-items-center mb-4">

          <div>

            <h2 className="fw-bold mb-1">
              Admin Dashboard
            </h2>

           

          </div>


        </div>

        {/* KPI CARDS */}

        <div className="row">

          <DashboardCard
            title="Active Users"
            value={dashboard.active_users}
            color="primary"
            icon="👨‍💼"
          />

          <DashboardCard
            title="Total Leads"
            value={dashboard.total_leads}
            color="success"
            icon="📞"
          />

          <DashboardCard
            title="Upcoming Followups"
            value={dashboard.upcoming_followups}
            color="warning"
            icon="📅"
          />

          <DashboardCard
            title="Conversion Rate"
            value={`${dashboard.conversion_rate}%`}
            color="danger"
            icon="📈"
          />

        </div>

        {/* CHARTS */}

        <div className="row mt-4">

          {/* WEEKLY PERFORMANCE */}

          <div className="col-lg-8 mb-4">

            <div className="card border-0 shadow-sm h-100">

              <div className="card-header bg-white border-0">

                <h5 className="fw-semibold mb-0">
                  Weekly Call Performance
                </h5>

              </div>

              <div className="card-body">

                <Line
                  data={weeklyChart}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        display: true
                      }
                    }
                  }}
                />

              </div>

            </div>

          </div>

          {/* CONVERSION */}

          <div className="col-lg-4 mb-4">

            <div className="card border-0 shadow-sm h-100">

              <div className="card-header bg-white border-0">

                <h5 className="fw-semibold mb-0">
                  Conversion Analysis
                </h5>

              </div>

              <div className="card-body d-flex align-items-center justify-content-center">

                <div style={{ width: "260px" }}>

                  <Doughnut data={conversionChart} />

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* SECOND ROW */}

        <div className="row">

          {/* USER ANALYSIS */}

          <div className="col-lg-7 mb-4">

            <div className="card border-0 shadow-sm">

              <div className="card-header bg-white border-0">

                <h5 className="fw-semibold mb-0">
                  User Wise Leads Analysis
                </h5>

              </div>

              <div className="card-body table-responsive">

                <table className="table table-hover align-middle">

                  <thead className="table-light">

                    <tr>

                      <th>User</th>
                      <th>Total Leads</th>
                      <th>Followups</th>
                      <th>Conversions</th>
                      <th>Performance</th>

                    </tr>

                  </thead>

                  <tbody>

                    {
                      dashboard.user_analysis.map(
                        (item, index) => (

                          <tr key={index}>

                            <td className="fw-semibold">
                              {item.username}
                            </td>

                            <td>
                              {item.total_leads}
                            </td>

                            <td>
                              {item.followups}
                            </td>

                            <td>
                              {item.conversions}
                            </td>

                            <td width="200">

                              <div className="progress">

                                <div
                                  className="progress-bar bg-success"
                                  style={{
                                    width: `${item.performance}%`
                                  }}
                                >
                                  {item.performance}%
                                </div>

                              </div>

                            </td>

                          </tr>

                        )
                      )
                    }

                  </tbody>

                </table>

              </div>

            </div>

          </div>

          {/* MONTHLY GROWTH */}

          <div className="col-lg-5 mb-4">

            <div className="card border-0 shadow-sm h-100">

              <div className="card-header bg-white border-0">

                <h5 className="fw-semibold mb-0">
                  Monthly Lead Growth
                </h5>

              </div>

              <div className="card-body">

                <Bar
                  data={monthlyChart}
                  options={{
                    responsive: true
                  }}
                />

              </div>

            </div>

          </div>

        </div>

        {/* FOLLOWUP TABLE */}

        <div className="row">

          <div className="col-12">

            <div className="card border-0 shadow-sm">

              <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">

                <h5 className="fw-semibold mb-0">
                  Upcoming Followups
                </h5>

                <span className="badge bg-warning">
                  {dashboard.recent_followups.length} Pending
                </span>

              </div>

              <div className="card-body table-responsive">

                <table className="table table-hover align-middle">

                  <thead className="table-light">

                    <tr>

                      <th>Lead</th>
                      <th>Phone</th>
                      <th>User</th>
                      <th>Followup Date</th>
                      <th>Status</th>

                    </tr>

                  </thead>

                  <tbody>

                    {
                      dashboard.recent_followups.map(
                        (item, index) => (

                          <tr key={index}>

                            <td className="fw-semibold">
                              {item.student_name}
                            </td>

                            <td>
                              {item.phone}
                            </td>

                            <td>
                              {item.username}
                            </td>

                            <td>
                              {item.followup_date}
                            </td>

                            <td>

                              <span className="badge bg-warning">
                                Pending
                              </span>

                            </td>

                          </tr>

                        )
                      )
                    }

                  </tbody>

                </table>

              </div>

            </div>

          </div>

        </div>

      </div>

    </Layout>

  );

}

// =========================
// KPI CARD COMPONENT
// =========================

const DashboardCard = ({
  title,
  value,
  color,
  icon
}) => (

  <div className="col-md-6 col-xl-3 mb-4">

    <div className="card border-0 shadow-sm dashboard-card h-100">

      <div className="card-body">

        <div className="d-flex justify-content-between align-items-center">

          <div>

            <p className="text-muted mb-2">
              {title}
            </p>

            <h2 className={`fw-bold text-${color}`}>
              {value}
            </h2>

          </div>

          <div
            className={`bg-${color} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center`}
            style={{
              width: "60px",
              height: "60px",
              fontSize: "28px"
            }}
          >
            {icon}
          </div>

        </div>

      </div>

    </div>

  </div>

);

export default Dashboard;