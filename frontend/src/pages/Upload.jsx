import React, { useState, useEffect } from "react";
import Layout from "../layouts/Layout";

function Upload() {

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const [colleges, setColleges] = useState([]);
  const [students, setStudents] = useState({});
const [openCollege, setOpenCollege] = useState({});
  // LOAD COLLEGES
  useEffect(() => {
    loadColleges();
  }, []);

  const loadColleges = async () => {
    try {

      const res = await fetch("http://localhost:5000/api/colleges");

      const data = await res.json();

      if (data.success) {
        setColleges(data.data);
      }

    } catch (err) {
      console.log(err);
    }
  };

  // LOAD STUDENTS
  const loadStudents = async (collegeId) => {

    // already loaded
    if (students[collegeId]) return;

    try {

      const res = await fetch(
        `http://localhost:5000/api/students/${collegeId}`
      );

      const data = await res.json();

      if (data.success) {

        setStudents((prev) => ({
          ...prev,
          [collegeId]: data.data
        }));

      }

    } catch (err) {
      console.log(err);
    }
  };

  // DELETE COLLEGE
  const deleteCollege = async (id) => {

    if (!window.confirm("Delete college and all students?")) {
      return;
    }

    try {

      const res = await fetch(
        `http://localhost:5000/api/college/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await res.json();

      alert(data.message);

      loadColleges();

    } catch (err) {

      console.log(err);

      alert("Delete failed");
    }
  };

  // DELETE STUDENT
  const deleteStudent = async (studentId, collegeId) => {

    if (!window.confirm("Delete student?")) {
      return;
    }

    try {

      const res = await fetch(
        `http://localhost:5000/api/student/${studentId}`,
        {
          method: "DELETE"
        }
      );

      const data = await res.json();

      alert(data.message);

      // reload students
      const studentRes = await fetch(
        `http://localhost:5000/api/students/${collegeId}`
      );

      const studentData = await studentRes.json();

      setStudents((prev) => ({
        ...prev,
        [collegeId]: studentData.data
      }));

      loadColleges();

    } catch (err) {

      console.log(err);

      alert("Delete failed");
    }
  };

  // FILE CHANGE
  const handleFileChange = (e) => {

    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // UPLOAD
  const handleUpload = async () => {

    if (!file) {
      alert("Please select Excel file");
      return;
    }

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      const res = await fetch(
        "http://localhost:5000/api/excel-upload",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await res.json();

      if (data.success) {

        alert(data.message);

        setFile(null);

        document.getElementById("excelFile").value = "";

        loadColleges();

      } else {

        alert(data.message);
      }

    } catch (err) {

      console.log(err);

      alert("Server error");

    } finally {

      setLoading(false);
    }
  };

  return (

    <Layout>

      <div className="container-fluid p-0">

        <div className="d-flex justify-content-between align-items-center mb-3">

          <h1 className="h3">
            <strong>Excel Upload</strong>
          </h1>

          <a
            href="/templates/lead_template.xlsx"
            download
            className="btn btn-success"
          >
            Download Template
          </a>

        </div>

        <div className="card shadow-sm">

          <div className="card-header">
            <h5 className="card-title mb-0">
              Upload Excel
            </h5>
          </div>

          <div className="card-body">

            <div className="row">

              <div className="col-md-8">

                <input
                  type="file"
                  id="excelFile"
                  className="form-control"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                />

              </div>

              <div className="col-md-4">

                <button
                  className="btn btn-primary w-100"
                  onClick={handleUpload}
                  disabled={loading}
                >

                  {
                    loading
                      ? "Uploading..."
                      : "Upload Excel"
                  }

                </button>

              </div>

            </div>

            {
              file && (
                <div className="alert alert-info mt-3 mb-0">
                  Selected File:
                  <strong className="ms-2">
                    {file.name}
                  </strong>
                </div>
              )
            }

          </div>

        </div>

        {/* COLLEGE TABLE */}

        <div className="card mt-4 shadow-sm">

          <div className="card-header">
            <h5 className="card-title mb-0">
              Lead List
            </h5>
          </div>

          <div className="card-body p-0">

            <div className="table-responsive">

              <table className="table table-hover mb-0">

                <thead className="table-light">

  <tr>
    <th width="60">#</th>
    <th>Lead Head</th>
    <th width="150">Lead</th>
    <th width="250">Actions</th>
  </tr>

</thead>

                <tbody>

{
  colleges.length > 0 ? (
    colleges.map((college, index) => (
      <React.Fragment key={college.id}>

        {/* COLLEGE ROW */}

        <tr>

          <td>{index + 1}</td>

          <td>
            <strong>
              {college.college_name}
            </strong>
          </td>

          <td>

            <span className="badge bg-primary">
              {college.student_count} Students
            </span>

          </td>

          <td>

            <button
              className="btn btn-sm btn-info me-2"
              onClick={() => {

                // TOGGLE
                setOpenCollege((prev) => ({
                  ...prev,
                  [college.id]: !prev[college.id]
                }));

                // LOAD ONLY FIRST TIME
                if (!students[college.id]) {
                  loadStudents(college.id);
                }

              }}
            >
              {
                openCollege[college.id]
                  ? "Hide Students"
                  : "View Students"
              }
            </button>

            <button
              className="btn btn-sm btn-danger"
              onClick={() => deleteCollege(college.id)}
            >
              Delete
            </button>

          </td>

        </tr>

        {/* STUDENT DETAILS */}

        {
          openCollege[college.id] && (

            <tr>

              <td colSpan="4">

                <div className="p-3 bg-light">

                  <h6 className="mb-3">
                    Student Details
                  </h6>

                  <div className="table-responsive">

                    <table className="table table-bordered table-striped">

                      <thead className="table-dark">

                        <tr>
                          <th width="60">#</th>
                          <th>Name</th>
                          <th>Phone</th>
                          <th>Email</th>
                          <th width="100">Action</th>
                        </tr>

                      </thead>

                      <tbody>

                        {
                          students[college.id]?.length > 0 ? (

                            students[college.id].map((student, sIndex) => (

                              <tr key={student.id}>

                                <td>
                                  {sIndex + 1}
                                </td>

                                <td>
                                  {student.student_name}
                                </td>

                                <td>
                                  {student.phone}
                                </td>

                                <td>
                                  {student.email}
                                </td>

                                <td>

                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() =>
                                      deleteStudent(
                                        student.id,
                                        college.id
                                      )
                                    }
                                  >
                                    Delete
                                  </button>

                                </td>

                              </tr>

                            ))

                          ) : (

                            <tr>

                              <td
                                colSpan="5"
                                className="text-center"
                              >
                                No students found
                              </td>

                            </tr>

                          )
                        }

                      </tbody>

                    </table>

                  </div>

                </div>

              </td>

            </tr>

          )
        }

      </React.Fragment>
    ))
  ) : (
    <tr>

      <td
        colSpan="4"
        className="text-center p-4"
      >
        No colleges found
      </td>

    </tr>
  )
}

</tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

    </Layout>
  );
}

export default Upload;