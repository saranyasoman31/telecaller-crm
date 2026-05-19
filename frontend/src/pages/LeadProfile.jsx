import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../layouts/Layout";

function LeadProfile() {

  const { id } = useParams();

  const [student, setStudent] = useState({});
  const [centers, setCenters] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [activeTab, setActiveTab] = useState("personal");

  const [followups, setFollowups] = useState([
    {

      call_date: "",
      followup_date: "",
      comment: "",
      demo_needed: "No",
      demo_date: "",
      center_id: "",
      demo_comment: ""
    }
  ]);

  useEffect(() => {

    loadStudent();
    loadCenters();

  }, []);

  // LOAD STUDENT
  const loadStudent = async () => {

    try {

      const res = await fetch(
        `http://localhost:5000/api/student-profile/${id}`
      );

      const data = await res.json();

      if (data.success) {

        setStudent(data.student);

        if (data.student.photo) {

          setPreview(
            `http://localhost:5000/uploads/${data.student.photo}`
          );

        }

        setFollowups(
    data.followups && data.followups.length > 0
      ? data.followups.map((item) => ({
          ...item,
          call_date: item.call_date
            ? item.call_date.split("T")[0]
            : "",
          followup_date: item.followup_date
            ? item.followup_date.split("T")[0]
            : ""
        }))
      : [
          {
            call_date: "",
            followup_date: "",
            comment: "",
            demo_needed: "No",
            demo_date: "",
            center_id: "",
            demo_comment: ""
          }
        ]
  );

      }

    } catch (err) {

      console.log(err);

    }

  };

  // LOAD CENTERS
  const loadCenters = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/centers"
      );

      const data = await res.json();

      if (data.success) {

        setCenters(data.data);

      }

    } catch (err) {

      console.log(err);

    }

  };

  // INPUT CHANGE
  const handleChange = (e) => {

    setStudent({
      ...student,
      [e.target.name]: e.target.value
    });

  };

  // FOLLOWUP CHANGE
  const handleFollowupChange = (
    index,
    field,
    value
  ) => {

    const updated = [...followups];

    updated[index][field] = value;

    setFollowups(updated);

  };

  // ADD FOLLOWUP
  const addFollowup = () => {

    setFollowups([
      ...followups,
      {
        call_date: "",
        followup_date: "",
        comment: "",
        demo_needed: "No",
        demo_date: "",
        center_id: "",
        demo_comment: ""
      }
    ]);

  };

  // REMOVE FOLLOWUP
  const removeFollowup = (index) => {

    const updated = [...followups];

    updated.splice(index, 1);

    setFollowups(updated);

  };

  // SAVE PERSONAL
  const savePersonal = async () => {

    try {

      const formData = new FormData();

      formData.append(
        "student_name",
        student.student_name || ""
      );

      formData.append(
        "phone",
        student.phone || ""
      );

      formData.append(
        "whatsapp",
        student.whatsapp || ""
      );

      formData.append(
        "email",
        student.email || ""
      );

      formData.append(
        "address",
        student.address || ""
      );

      formData.append(
        "lead_through",
        student.lead_through || ""
      );

      formData.append(
        "qualification",
        student.qualification || ""
      );

      formData.append(
        "occupation",
        student.occupation || ""
      );

      if (photo) {

        formData.append(
          "photo",
          photo
        );

      }

      const res = await fetch(
        `http://localhost:5000/api/student-profile/${id}`,
        {
          method: "PUT",
          body: formData
        }
      );

      const data = await res.json();

      alert(data.message);

      loadStudent();

    } catch (err) {

      console.log("UPDATE ERROR:", err.message);

    }

  };

  // SAVE FOLLOWUPS
  const saveFollowups = async () => {

    try {

      const res = await fetch(
        `http://localhost:5000/api/student-followups/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            followups
          })
        }
      );

      const data = await res.json();

      alert(data.message);

    } catch (err) {

      console.log(err);

    }

  };

  const saveDemo = async () => {

  try {

    const res = await fetch(
      `http://localhost:5000/api/student-demo/${id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          demo_needed: student.demo_needed,
          demo_date: student.demo_date,
          center_id: student.center_id,
          demo_comment: student.demo_comment
        })
      }
    );

    const data = await res.json();

    alert(data.message);

    loadStudent();

  } catch (err) {

    console.log(err);

  }

};

  // SAVE CONVERSION
  const saveConversion = async () => {

    try {

      const res = await fetch(
        `http://localhost:5000/api/student-conversion/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            conversion_status:
              student.conversion_status,
            conversion_date:
              student.conversion_date,
            conversion_comment:
              student.conversion_comment
          })
        }
      );

      const data = await res.json();

      alert(data.message);

    } catch (err) {

      console.log(err);

    }

  };

  return (

    <Layout>

      <div className="container-fluid p-0">

        <h1 className="h3 mb-3">
          Lead Profile
        </h1>

        {/* TAB BUTTONS */}

        <div className="d-flex gap-2 mb-4 flex-wrap">

  {[
    { key: "personal", label: "Personal Info" },
    { key: "followup", label: "Followups" },
    { key: "demo", label: "Demo" },
    { key: "conversion", label: "Conversion" }
  ].map((tab) => (
    <button
      key={tab.key}
      onClick={() => setActiveTab(tab.key)}
      className={`btn px-3 py-2 ${
        activeTab === tab.key ? "btn-primary" : "btn-outline-primary"
      }`}
    >
      {tab.label}
    </button>
  ))}

</div>

        {/* PERSONAL */}

        {
          activeTab === "personal" && (

            <div className="card shadow-sm border-0 rounded-3">
  <div className="card-body p-4">

    <div className="row g-4">

      {/* IMAGE */}
      <div className="col-md-3 text-center">
        <img
          src={preview || "/img/avatars/avatar.jpg"}
          className="rounded-circle shadow-sm border"
          style={{ width: 160, height: 160, objectFit: "cover" }}
        />

        <input
          type="file"
          className="form-control mt-3"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setPhoto(file);
              setPreview(URL.createObjectURL(file));
            }
          }}
        />
      </div>

      {/* FORM */}
      <div className="col-md-9">
        <div className="row g-3">

          {[
            { label: "Name", name: "student_name" },
            { label: "Phone", name: "phone" },
            { label: "WhatsApp", name: "whatsapp" },
            { label: "Email", name: "email" },
            { label: "Lead Through", name: "lead_through" },
            { label: "Qualification", name: "qualification" },
            { label: "Occupation", name: "occupation" }
          ].map((f) => (
            <div className="col-md-6" key={f.name}>
              <label className="form-label">{f.label}</label>
              <input
                className="form-control"
                name={f.name}
                value={student[f.name] || ""}
                onChange={handleChange}
              />
            </div>
          ))}

          <div className="col-6">
            <label className="form-label">Address</label>
            <textarea
              className="form-control"
              rows="3"
              name="address"
              value={student.address || ""}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="mt-4 text-end">
          <button className="btn btn-primary px-4" onClick={savePersonal}>
            Save Changes
          </button>
        </div>

      </div>
    </div>

  </div>
</div>

          )
        }

        {/* FOLLOWUP */}

        {
          activeTab === "followup" && (

            <div className="card border-0 shadow-sm">
  <div className="card-body p-4">

    <div className="d-flex justify-content-between mb-3">
      <h5 className="mb-0">Followups</h5>
      <button className="btn btn-success btn-sm" onClick={addFollowup}>
        + Add
      </button>
    </div>

    <div className="table-responsive">
      <table className="table table-hover align-middle">

        <thead className="table-light">
          <tr>
            <th>Call</th>
            <th>Followup</th>
            <th>Comment</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {followups.map((item, index) => (
            <tr key={index}>

              <td>
                <input type="date"
                  className="form-control form-control-sm"
                  value={item.call_date || ""}
                  onChange={(e) =>
                    handleFollowupChange(index, "call_date", e.target.value)
                  }
                />
              </td>

              <td>
                <input type="date"
                  className="form-control form-control-sm"
                  value={item.followup_date || ""}
                  onChange={(e) =>
                    handleFollowupChange(index, "followup_date", e.target.value)
                  }
                />
              </td>

              <td>
                <textarea
                  className="form-control form-control-sm"
                  value={item.comment || ""}
                  onChange={(e) =>
                    handleFollowupChange(index, "comment", e.target.value)
                  }
                />
              </td>

              <td className="text-end">
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => removeFollowup(index)}
                >
                  ✕
                </button>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>

    <div className="text-end mt-3">
      <button className="btn btn-primary" onClick={saveFollowups}>
        Save Followups
      </button>
    </div>

  </div>
</div>

          )
        }

        {/* DEMO */}

        {
          activeTab === "demo" && (

           <div className="card shadow-sm border-0">
  <div className="card-body p-4">

    <h5 className="mb-3">Demo Details</h5>

    <div className="row g-3">

      <div className="col-md-4">
        <label className="form-label">Demo Needed</label>
        <select
          className="form-control"
          name="demo_needed"
          value={student.demo_needed || "No"}
          onChange={handleChange}
        >
          <option>No</option>
          <option>Yes</option>
        </select>
      </div>

      <div className="col-md-4">
        <label className="form-label">Demo Date</label>
        {student.demo_needed === "Yes" ? (
          <input
            type="date"
            className="form-control"
            name="demo_date"
            value={student.demo_date?.split("T")[0] || ""}
            onChange={handleChange}
          />
        ) : (
          <div className="text-muted">Not Required</div>
        )}
      </div>

      <div className="col-md-4">
        <label className="form-label">Comment</label>
        <textarea
          className="form-control"
          name="demo_comment"
          value={student.demo_comment || ""}
          onChange={handleChange}
        />
      </div>

    </div>

    <div className="text-end mt-3">
      <button className="btn btn-primary" onClick={saveDemo}>
        Save Demo
      </button>
    </div>

  </div>
</div>

          )
        }

        {/* CONVERSION */}

        {
          activeTab === "conversion" && (

            <div className="card">

              <div className="card-body">

                <div className="row">

                  <div className="col-md-4 mb-3">

                    <label>
                      Conversion
                    </label>

                    <select
                      className="form-control"
                      name="conversion_status"
                      value={
                        student.conversion_status || ""
                      }
                      onChange={handleChange}
                    >

                      <option value="No">
                        No
                      </option>

                      <option value="Yes">
                        Yes
                      </option>

                    </select>

                  </div>

                  <div className="col-md-4 mb-3">

                    <label>
                      Conversion Date
                    </label>

                    <input
                      type="date"
                      className="form-control"
                      name="conversion_date"
                      
                      value={
    student.conversion_date
      ? student.conversion_date.split("T")[0]
      : ""
  }
                      onChange={handleChange}
                    />

                  </div>

                  <div className="col-md-4 mb-3">

                    <label>
                      Comment
                    </label>

                    <textarea
                      className="form-control"
                      rows="4"
                      name="conversion_comment"
                      value={
                        student.conversion_comment || ""
                      }
                      onChange={handleChange}
                    ></textarea>

                  </div>

                </div>

                <button
                  className="btn btn-primary"
                  onClick={saveConversion}
                >
                  Save Conversion
                </button>

              </div>

            </div>

          )
        }

      </div>

    </Layout>

  );

}

export default LeadProfile;