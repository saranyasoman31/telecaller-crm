import { Link } from "react-router-dom";
import { getUser } from "../services/auth";

function Sidebar() {

  const user = getUser();

  return (

    <nav id="sidebar" className="sidebar js-sidebar">

      <div className="sidebar-content js-simplebar">

        <div className="sidebar-brand">
          <span className="align-middle">
            Telecaller
          </span>
        </div>

        <ul className="sidebar-nav">

          {/* ADMIN MENU */}

          {
            user?.role?.toLowerCase().trim() === "admin" && (
              <>

                <li className="sidebar-header">
                  Admin
                </li>
 <li className="sidebar-item">
            <Link className="sidebar-link" to="/dashboard">
              <i className="align-middle" data-feather="check-square"></i> <span className="align-middle">Dashboard</span>
            </Link>
          </li>
                <li className="sidebar-item">
                  <Link
                    className="sidebar-link"
                    to="/user-management"
                  >
                    <i
                      className="align-middle"
                      data-feather="users"
                    ></i>

                    <span className="align-middle">
                      User Management
                    </span>
                  </Link>
                </li>

                <li className="sidebar-item">
                  <Link
                    className="sidebar-link"
                    to="/upload"
                  >
                    <i
                      className="align-middle"
                      data-feather="upload"
                    ></i>

                    <span className="align-middle">
                      Lead Entry
                    </span>
                  </Link>
                </li>
 <li className="sidebar-item">
    <a data-bs-toggle="collapse" href="#adminReports" className="sidebar-link collapsed">
        <i className="align-middle" data-feather="bar-chart-2"></i> 
        <span className="align-middle">Reports</span>
    </a>

    <ul id="adminReports" className="sidebar-dropdown list-unstyled collapse">
       <li className="sidebar-item">
  <Link
    className="sidebar-link"
    to="/lead-status-report"
  >
    Lead Status Report
  </Link>
</li>
<li className="sidebar-item">
  <Link
    className="sidebar-link"
    to="/user-call-report"
  >
    User-wise call Report
  </Link>
</li>
<li className="sidebar-item">
  <Link
    className="sidebar-link"
    to="/followup-pending-report"
  >
    Followup Pending
  </Link>
</li>
        
        
       
    </ul>
</li>
              </>
            )
          }

          {/* USER MENU */}

          {
            user?.role?.toLowerCase().trim() === "user" && (
              <>

                <li className="sidebar-header">
                  User
                </li>

                <li className="sidebar-item">

                  <Link
                    className="sidebar-link"
                    to="/user-dashboard"
                  >
                    <i
                      className="align-middle"
                      data-feather="home"
                    ></i>

                    <span className="align-middle">
                      Dashboard
                    </span>

                  </Link>

                </li>

                <li className="sidebar-item">

                  <Link
                    className="sidebar-link"
                    to="/lead-list"
                  >
                    <i
                      className="align-middle"
                      data-feather="list"
                    ></i>

                    <span className="align-middle">
                      Lead List
                    </span>

                  </Link>

                </li>

                <li className="sidebar-item">

                  <Link
                    className="sidebar-link"
                    to="/user-call-history"
                  >
                    <i
                      className="align-middle"
                      data-feather="phone"
                    ></i>

                    <span className="align-middle">
                      Call History
                    </span>

                  </Link>

                </li>
                <li className="sidebar-item">
  <Link
    className="sidebar-link"
    to="/followup-pending-report"
  >
    Followup Pending
  </Link>
</li>

              </>
            )
          }

        </ul>

      </div>

    </nav>

  );

}

export default Sidebar;