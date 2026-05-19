import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";

function UserCallReport() {

  const today = new Date().toISOString().split("T")[0];

  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [data, setData] = useState([]);

  const loadReport = async () => {
    const res = await fetch(
      `http://localhost:5000/api/user-call-report?from=${from}&to=${to}`
    );

    const result = await res.json();

    if (result.success) {
      setData(result.data);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  return (
    <Layout>

      <div className="container-fluid p-3">

        <h3 className="mb-3">User Wise Call Report</h3>

        {/* FILTER */}
        <div className="card mb-3">
          <div className="card-body d-flex gap-2">

            <input
              type="date"
              className="form-control"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />

            <input
              type="date"
              className="form-control"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />

            <button className="btn btn-primary" onClick={loadReport}>
              Search
            </button>

          </div>
        </div>

        {/* TABLE */}
        <div className="card">
          <div className="card-body table-responsive">

            <table className="table table-bordered">

              <thead className="table-dark">
                <tr>
                  <th>User</th>
                  <th>Total Leads</th>
                  <th>Total Calls</th>
                  <th>Demo Count</th>
                  <th>Conversions</th>
                </tr>
              </thead>

              <tbody>

                {data.map((item, i) => (
                  <tr key={i}>

                    <td className="fw-bold">
                      {item.user_name}
                    </td>

                    <td>{item.total_leads}</td>

                    <td>{item.total_calls}</td>

                    <td>
                      <span className="badge bg-warning">
                        {item.demo_count}
                      </span>
                    </td>

                    <td>
                      <span className="badge bg-success">
                        {item.converted_count}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        </div>

      </div>

    </Layout>
  );
}

export default UserCallReport;