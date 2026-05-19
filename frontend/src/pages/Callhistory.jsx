import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import { getUser } from "../services/auth";
import { formatDate } from "../utils/date";

function UserCallHistory() {

  const user = getUser();

  const [data, setData] = useState([]);
  const today = new Date().toISOString().split("T")[0];

const [from, setFrom] = useState(today);
const [to, setTo] = useState(today);

const [colleges, setColleges] = useState([]);
const [collegeId, setCollegeId] = useState("");

  const loadData = async () => {
    const res = await fetch(
      `http://localhost:5000/api/user-call-history/${user.id}?from=${from}&to=${to}&college_id=${collegeId}`
    );

    const result = await res.json();

    if (result.success) {
      setData(result.data);
    }
  };
const loadColleges = async () => {

  try {

    const res = await fetch(
      `http://localhost:5000/api/user-colleges/${user.id}`
    );

    const result = await res.json();

    if (result.success) {
      setColleges(result.data);
    }

  } catch (err) {

    console.log(err);

  }

};

  useEffect(() => {

  loadData();
  loadColleges();

}, []);

  return (
    <Layout>

      <div className="container-fluid p-3">

        <h3>User Call History</h3>

        {/* FILTER */}
        <div className="row mb-3">

          <div className="col-md-3">
            <input type="date" className="form-control"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <input type="date" className="form-control"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <div className="col-md-3">

  <select
    className="form-control"
    value={collegeId}
    onChange={(e) => setCollegeId(e.target.value)}
  >

    <option value="">
      All Lead Heads
    </option>

    {colleges.map((c) => (

      <option key={c.id} value={c.id}>
        {c.college_name}
      </option>

    ))}

  </select>

</div>

          <div className="col-md-2">
            <button className="btn btn-primary" onClick={loadData}>
              Search
            </button>
          </div>

        </div>

        {/* TABLE */}
        {/* LEAD CARDS */}
<div className="row">

  {data.length === 0 ? (
    <div className="col-12 text-center text-muted py-5">
      No records found
    </div>
  ) : (

    data.map((item, i) => (

      <div className="col-12 mb-3" key={i}>

        <div
  className={`card shadow-sm border-0 ${
    item.conversion_status === "Yes"
      ? "border-success"
      : ""
  }`}
  style={{
    background:
      item.conversion_status === "Yes"
        ? "linear-gradient(135deg,#f0fdf4,#ffffff)"
        : "#fff",
    borderWidth:
      item.conversion_status === "Yes"
        ? "2px"
        : "1px"
  }}
>

          

          {/* BODY */}
         <div className="card-body">

  {/* TOP SUMMARY */}
  <div>

  <div className="d-flex align-items-center gap-2">

    <h6 className="mb-1">
      {item.student_name}
    </h6>

    {item.conversion_status === "Yes" && (
      <span className="badge bg-success">
        Converted
      </span>
    )}

  </div>
<div className="text-end">
      <small className="text-muted">
        Created: {formatDate(item.created_at)}
      </small>
    </div>
  <div className="small text-muted">
  {item.phone}
</div>

<div className="small fw-semibold text-primary">
  {item.college_name}
</div>

</div>

  {/* STATUS ROW */}
  <div className="d-flex flex-wrap gap-2 mb-3">

    <span className="badge bg-light text-dark border">
      Demo: {item.demo_needed || "No"}
    </span>

    <span className="badge bg-light text-dark border">
      Conversion: {item.conversion_status || "Pending"}
    </span>

  </div>

  {/* DEMO + CONVERSION (SIDE BY SIDE) */}
  <div className="row mb-3">

    <div className="col-md-6">
      <div className="p-2 border rounded bg-light h-100">

        <div className="fw-semibold mb-1">Demo</div>

        <div className="small">
          <div><b>Date:</b> {formatDate(item.demo_date)}</div>
          <div><b>Comment:</b> {item.demo_comment || "-"}</div>
        </div>

      </div>
    </div>

    <div className="col-md-6">
      <div className="p-2 border rounded bg-light h-100">

        <div className="fw-semibold mb-1">Conversion</div>

        <div className="small">
          <div><b>Date:</b> {formatDate(item.conversion_date)}</div>
          <div><b>Comment:</b> {item.conversion_comment || "-"}</div>
        </div>

      </div>
    </div>

  </div>

 {/* FOLLOWUP HISTORY */}
<div className="mt-4">

  <div className="d-flex justify-content-between align-items-center mb-3">

    <h6 className="mb-0 fw-bold">
      Followup History
    </h6>

    <span className="badge bg-primary">
      {item.followups?.length || 0} Followups
    </span>

  </div>

  {item.followups?.length > 0 ? (

    <div className="position-relative">

      {/* TIMELINE LINE */}
      <div
        style={{
          position: "absolute",
          left: "11px",
          top: 0,
          bottom: 0,
          width: "2px",
          background: "#dee2e6"
        }}
      ></div>

      {item.followups.map((f, i) => (

        <div
          key={i}
          className="position-relative ps-5 mb-4"
        >

          {/* TIMELINE DOT */}
          <div
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              background: "#0d6efd",
              position: "absolute",
              left: 0,
              top: 2,
              border: "4px solid #fff",
              boxShadow: "0 0 0 2px #0d6efd"
            }}
          ></div>

          {/* FOLLOWUP CARD */}
          <div
            className="border rounded-3 p-3 bg-light"
            style={{
              borderColor: "#e9ecef"
            }}
          >

            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-2">

              <div className="fw-semibold text-primary">
                Followup #{i + 1}
              </div>

              <small className="text-muted">
                {formatDate(f.followup_date)}
              </small>

            </div>

            {/* COMMENT */}
            <div
              className="text-dark"
              style={{
                fontSize: "14px",
                lineHeight: "1.7"
              }}
            >
              {f.comment || "No comment added"}
            </div>

          </div>

        </div>

      ))}

    </div>

  ) : (

    <div className="text-center py-4 border rounded bg-light text-muted">

      No followup history available

    </div>

  )}

</div>

</div>

        </div>

      </div>

    ))

  )}

</div>

      </div>

    </Layout>
  );
}

export default UserCallHistory;