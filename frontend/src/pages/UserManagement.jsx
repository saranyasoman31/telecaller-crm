import React, { useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import Select from "react-select";
import {
  FaUserTie,
  FaUsers,
  FaPlus,
  FaEdit,
  FaTrash,
  FaUserCheck
} from "react-icons/fa";

function UserManagement() {

  const [form, setForm] = useState({
    id: "",
    name: "",
    username: "",
    password: "",
    status: "Active",
    colleges: []
  });

  const [collegeList, setCollegeList] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const collegeOptions = (collegeList || []).map((college) => ({
    value: college.id,
    label: college.college_name
  }));

  useEffect(() => {
    loadColleges();
    loadUsers();
  }, []);

  // ==============================
  // LOAD COLLEGES
  // ==============================

  const loadColleges = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/available-colleges"
      );

      const data = await res.json();

      if (data.success) {
        setCollegeList(data.data);
      }

    } catch (err) {
      console.log(err);
    }

  };

  // ==============================
  // LOAD USERS
  // ==============================

  const loadUsers = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/users"
      );

      const data = await res.json();

      if (data.success) {
        setUsers(data.data);
      }

    } catch (err) {
      console.log(err);
    }

  };

  // ==============================
  // INPUT CHANGE
  // ==============================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  // ==============================
  // SAVE USER
  // ==============================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!form.name) {
      alert("Enter name");
      return;
    }

    if (!form.username) {
      alert("Enter username");
      return;
    }

    if (!form.id && !form.password) {
      alert("Enter password");
      return;
    }

    if (form.colleges.length === 0) {
      alert("Select lead heads");
      return;
    }

    setLoading(true);

    try {

      let url = "http://localhost:5000/api/users";
      let method = "POST";

      if (form.id) {

        url = `http://localhost:5000/api/users/${form.id}`;
        method = "PUT";

      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      alert(data.message);

      setForm({
        id: "",
        name: "",
        username: "",
        password: "",
        status: "Active",
        colleges: []
      });

      loadUsers();
      loadColleges();

    } catch (err) {

      console.log(err);

    }

    setLoading(false);

  };

  // ==============================
  // EDIT USER
  // ==============================

  const editUser = async (id) => {

    try {

      const res = await fetch(
        `http://localhost:5000/api/users/${id}`
      );

      const data = await res.json();

      if (data.success) {

        setForm({
          id: data.user.id,
          name: data.user.name,
          username: data.user.username,
          password: "",
          status: data.user.status,
          colleges: data.colleges.map(Number)
        });

        setCollegeList(data.availableColleges || []);

        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });

      }

    } catch (err) {

      console.log(err);

    }

  };

  // ==============================
  // DELETE USER
  // ==============================

  const deleteUser = async (id) => {

    if (!window.confirm("Delete this user?")) {
      return;
    }

    try {

      const res = await fetch(
        `http://localhost:5000/api/users/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await res.json();

      alert(data.message);

      loadUsers();

    } catch (err) {

      console.log(err);

    }

  };

  // ==============================
  // UI
  // ==============================

  return (

    <Layout>

      <div className="container-fluid p-0">

        {/* PAGE HEADER */}

        <div className="d-flex justify-content-between align-items-center mb-4">

          <div>

            <h2 className="fw-bold mb-1">
              User Management
            </h2>

            

          </div>

          

        </div>

        {/* USER FORM */}

        <div className="card border-0 shadow-sm mb-4 rounded-4">

          <div className="card-header bg-white border-0 py-3">

            <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">

              <FaUserTie className="text-primary" />

              {
                form.id
                  ? "Update User"
                  : "Create New User"
              }

            </h5>

          </div>

          <div className="card-body p-4">

            <form onSubmit={handleSubmit}>

              <div className="row">

                {/* NAME */}

                <div className="col-md-4 mb-4">

                  <label className="form-label fw-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                  />

                </div>

                {/* USERNAME */}

                <div className="col-md-4 mb-4">

                  <label className="form-label fw-semibold">
                    Username / Email
                  </label>

                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                  />

                </div>

                {/* PASSWORD */}

                <div className="col-md-4 mb-4">

                  <label className="form-label fw-semibold">
                    Password
                  </label>

                  <input
                    type="password"
                    className="form-control form-control-lg"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={
                      form.id
                        ? "Leave blank to keep old password"
                        : "Enter password"
                    }
                  />

                </div>

                {/* STATUS */}

                <div className="col-md-4 mb-4">

                  <label className="form-label fw-semibold">
                    Status
                  </label>

                  <select
                    className="form-select form-select-lg"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >

                    <option value="Active">
                      Active
                    </option>

                    <option value="Deactive">
                      Deactive
                    </option>

                  </select>

                </div>

                {/* LEAD HEADS */}

                <div className="col-md-8 mb-4">

                  <label className="form-label fw-semibold">
                    Assign Lead Heads
                  </label>

                  <Select
                    isMulti
                    options={collegeOptions}
                    value={collegeOptions.filter(option =>
                      form.colleges.includes(
                        Number(option.value)
                      )
                    )}
                    onChange={(selectedOptions) => {

                      const values = selectedOptions
                        ? selectedOptions.map((item) =>
                            Number(item.value)
                          )
                        : [];

                      setForm({
                        ...form,
                        colleges: values
                      });

                    }}
                    classNamePrefix="select"
                    placeholder="Select lead heads..."
                  />

                </div>

                {/* BUTTON */}

                <div className="col-md-12">

                  <button
                    className={`btn btn-lg ${
                      form.id
                        ? "btn-warning"
                        : "btn-primary"
                    } px-4`}
                    type="submit"
                    disabled={loading}
                  >

                    {
                      loading
                        ? "Please wait..."
                        : form.id
                        ? "Update User"
                        : "Create User"
                    }

                  </button>

                </div>

              </div>

            </form>

          </div>

        </div>

        {/* USER LIST */}

        <div className="card border-0 shadow-sm rounded-4">

          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">

            <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">

              <FaUsers className="text-primary" />

              User List

            </h5>

          </div>

          <div className="card-body">

            <div className="table-responsive">

              <table className="table align-middle table-hover">

                <thead className="table-light">

                  <tr>

                    <th>#</th>

                    <th>User</th>

                    <th>Username</th>

                    <th>Status</th>

                    <th>Assigned Lead Heads</th>

                    <th width="180">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {
                    users.length === 0 ? (

                      <tr>

                        <td
                          colSpan="6"
                          className="text-center py-5 text-muted"
                        >
                          No users found
                        </td>

                      </tr>

                    ) : (

                      users.map((user, index) => (

                        <tr key={user.id}>

                          <td className="fw-semibold">
                            {index + 1}
                          </td>

                          <td>

                            <div className="d-flex align-items-center gap-3">

                              <div
                                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                                style={{
                                  width: "45px",
                                  height: "45px",
                                  fontWeight: "bold"
                                }}
                              >
                                {user.name?.charAt(0)}
                              </div>

                              <div>

                                <div className="fw-semibold">
                                  {user.name}
                                </div>

                                <small className="text-muted">
                                  User ID : {user.id}
                                </small>

                              </div>

                            </div>

                          </td>

                          <td>
                            {user.username}
                          </td>

                          <td>

                            <span
                              className={`badge px-3 py-2 ${
                                user.status === "Active"
                                  ? "bg-success"
                                  : "bg-danger"
                              }`}
                            >
                              {user.status}
                            </span>

                          </td>

                          <td>

                            <div
                              style={{
                                maxWidth: "300px"
                              }}
                            >
                              {user.colleges}
                            </div>

                          </td>

                          <td>

                            <div className="d-flex gap-2">

                              <button
                                className="btn btn-sm btn-warning"
                                onClick={() =>
                                  editUser(user.id)
                                }
                              >

                                <FaEdit />

                              </button>

                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() =>
                                  deleteUser(user.id)
                                }
                              >

                                <FaTrash />

                              </button>

                            </div>

                          </td>

                        </tr>

                      ))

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

export default UserManagement;