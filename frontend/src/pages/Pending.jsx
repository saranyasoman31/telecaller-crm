import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import { getUser } from "../services/auth";

function FollowupPendingReport() {

  const [data, setData] = useState([]);
const user = getUser();
  const loadReport = async () => {
    const res = await fetch(
      `http://localhost:5000/api/followup-pending-report?user_id=${user.id}&role=${user.role}`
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

        {/* HEADER */}
        <div className="mb-3">
          <h3>Followup Pending Report</h3>
          
        </div>

        {/* TABLE */}
        <div className="card shadow-sm">
          <div className="card-body table-responsive">

            <table className="table table-hover">

             <thead className="table-dark">
  <tr>
    <th>#</th>
    <th>Lead</th>
    <th>Phone</th>
    <th>Lead Head</th>
    <th>Created</th>
    <th>Last Followup</th>
    <th>Upcoming Followup</th>
    <th>User</th>
  </tr>
</thead>

<tbody>
  {data.map((item, i) => (
    <tr key={i}>
      <td>{i + 1}</td>

      <td className="fw-bold">{item.student_name}</td>

      <td>{item.phone}</td>

      <td>{item.lead_head}</td>

      <td>
        {item.created_at
          ? new Date(item.created_at).toLocaleDateString()
          : "-"}
      </td>

      <td>
        {item.last_followup_date
          ? new Date(item.last_followup_date).toLocaleDateString()
          : "No Followup"}
      </td>

      <td>
        {item.upcoming_followup
          ? new Date(item.upcoming_followup).toLocaleDateString()
          : "Not Scheduled"}
      </td>

      <td>{item.user_name}</td>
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

export default FollowupPendingReport;