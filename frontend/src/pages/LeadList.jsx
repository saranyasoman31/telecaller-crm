import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import { getUser } from "../services/auth";
import { Link } from "react-router-dom";

function LeadList() {

  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");

  const user = getUser();

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/user-leads/${user.id}`
      );

      const data = await res.json();

      if (data.success) {
        setLeads(data.data);
      }

    } catch (err) {
      console.log(err);
    }
  };

  // FILTER
  const filteredLeads = leads.filter((lead) =>
    `${lead.student_name} ${lead.phone} ${lead.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Layout>

      <div className="container-fluid p-0">

        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-3">

          <h3 className="mb-0">Lead List</h3>

          <input
            type="text"
            className="form-control w-25"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* CARD */}
        <div className="card shadow-sm border-0">

          <div className="card-header bg-white">
            <strong>Total Leads: {filteredLeads.length}</strong>
          </div>

          <div className="card-body p-0">

            <div className="table-responsive">

              <table className="table table-hover table-striped align-middle mb-0">

                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Lead Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Lead Head</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredLeads.length > 0 ? (
                    filteredLeads.map((lead, index) => (
                      <tr key={lead.id}>

                        <td>{index + 1}</td>

                        <td>
                          <strong>{lead.student_name}</strong>
                        </td>

                        <td>{lead.phone || "-"}</td>

                        <td>{lead.email || "-"}</td>

                        <td>
                          <span className="badge bg-primary">
                            {lead.college_name}
                          </span>
                        </td>

                        <td className="text-center">
                          <Link
                            to={`/lead-profile/${lead.id}`}
                            className="btn btn-sm btn-outline-primary"
                          >
                            View
                          </Link>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        No leads found
                      </td>
                    </tr>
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

export default LeadList;