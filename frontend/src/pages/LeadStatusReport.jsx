import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";

function LeadStatusReport() {

  const today = new Date().toISOString().split("T")[0];

  const [report, setReport] = useState([]);

  const [filters, setFilters] = useState({
    from: today,
    to: today,
    status: "",
    lead_head: ""
  });

  useEffect(() => {
    loadReport();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const loadReport = async () => {
    try {

      const query = new URLSearchParams(filters).toString();

      const res = await fetch(
        `http://localhost:5000/api/lead-status-report?${query}`
      );

      const data = await res.json();

      if (data.success) {
        setReport(data.data);
      }

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Layout>

      <div className="container-fluid p-3">

        {/* HEADER */}
        <div className="mb-3">
          <h3 className="fw-bold">Lead Status Report</h3>
          
        </div>

        {/* FILTERS */}
        <div className="card mb-3 shadow-sm border-0">
          <div className="card-body">

            <div className="row">

              <div className="col-md-3 mb-2">
                <label>From</label>
                <input
                  type="date"
                  className="form-control"
                  name="from"
                  value={filters.from}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3 mb-2">
                <label>To</label>
                <input
                  type="date"
                  className="form-control"
                  name="to"
                  value={filters.to}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3 mb-2">
                <label>Status</label>
                <select
                  className="form-control"
                  name="status"
                  value={filters.status}
                  onChange={handleChange}
                >
                  <option value="">All</option>
                  <option value="Converted">Converted</option>
                  <option value="Pending">Pending</option>
                  <option value="Demo">Demo</option>
                </select>
              </div>

              <div className="col-md-3 d-flex align-items-end mb-2">
                <button
                  className="btn btn-primary w-100"
                  onClick={loadReport}
                >
                  Search
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* TABLE */}
        <div className="card shadow-sm border-0">
          <div className="card-body">

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead className="table-dark">
                  <tr>
                    <th>#</th>
                    <th>Lead</th>
                    <th>Phone</th>
                    <th>Lead Head</th>
                    <th>Created</th>
                    <th>Followups</th>
                    <th>Demo</th>
                    <th>Conversion</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {report.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-4 text-muted">
                        No data found
                      </td>
                    </tr>
                  ) : (

                    report.map((item, index) => (

                      <tr key={index}>

                        <td>{index + 1}</td>

                        <td className="fw-bold">
                          {item.student_name}
                        </td>

                        <td>{item.phone}</td>

                        <td>{item.college_name}</td>

                        <td>
  {item.created_at ? item.created_at.split("T")[0] : ""}
</td>

                        {/* FOLLOWUPS (ARRAY SUPPORT) */}
                        <td style={{ minWidth: "300px" }}>

  {item.followups?.length === 0 ? (
    <span className="text-muted">No followups</span>
  ) : (

    item.followups.map((f, i) => (
      <div key={i} className="mb-2 p-2 border rounded bg-light">

        {/* FOLLOWUP */}
        <div>
          <span className="badge bg-primary">
            Followup: {f.followup_date}
          </span>
        </div>

        {/* FOLLOWUP COMMENT */}
        <div className="small text-dark">
          {f.followup_comment || "-"}
        </div>

        {/* DEMO DATE */}
        {f.demo_date && (
          <div className="mt-1">
            <span className="badge bg-warning text-dark">
              Demo: {f.demo_date}
            </span>
          </div>
        )}

        {/* DEMO COMMENT */}
        {f.demo_comment && (
          <div className="small text-success">
            {f.demo_comment}
          </div>
        )}

      </div>
    ))

  )}

</td>

                        {/* DEMO */}
                        <td>
                          {item.followups?.some(f => f.demo_needed === "Yes") ? (
                            <span className="badge bg-warning">
                              Yes
                            </span>
                          ) : (
                            <span className="badge bg-secondary">
                              No
                            </span>
                          )}
                        </td>

                        {/* CONVERSION */}
                        <td>
                          {item.conversion_status === "Yes" ? (
                            <span className="badge bg-success">
                              Converted
                            </span>
                          ) : (
                            <span className="badge bg-danger">
                              Pending
                            </span>
                          )}
                        </td>

                        {/* STATUS */}
                        <td>
                          {item.conversion_status === "Yes"
                            ? "Closed"
                            : "In Progress"}
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </div>
        </div>

      </div>

    </Layout>
  );
}

export default LeadStatusReport;