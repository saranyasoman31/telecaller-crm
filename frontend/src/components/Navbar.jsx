import { logout, getUser } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import * as bootstrap from "bootstrap";

function Navbar() {

  const navigate = useNavigate();

  // ✅ GET LOGGED USER
  const user = getUser();

  const handleLogout = () => {

    logout();
    navigate("/");

  };

  useEffect(() => {

    // Initialize dropdowns
    const dropdownTriggerList = document.querySelectorAll(
      '[data-bs-toggle="dropdown"]'
    );

    dropdownTriggerList.forEach((el) => {
      new bootstrap.Dropdown(el);
    });

    // Sidebar toggle
    const toggle = document.querySelector(".js-sidebar-toggle");
    const sidebar = document.querySelector("#sidebar");

    if (toggle && sidebar) {

      toggle.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
      });

    }

  }, []);

  return (

    <nav className="navbar navbar-expand navbar-light navbar-bg shadow-sm">

      {/* Sidebar toggle */}
      <a
        href="#"
        className="sidebar-toggle js-sidebar-toggle"
        onClick={(e) => e.preventDefault()}
      >
        <i className="hamburger align-self-center"></i>
      </a>

      <div className="navbar-collapse collapse">

        <ul className="navbar-nav navbar-align">

          <li className="nav-item dropdown">

            {/* Mobile */}
            <a
              href="#"
              className="nav-icon dropdown-toggle d-inline-block d-sm-none"
              data-bs-toggle="dropdown"
              onClick={(e) => e.preventDefault()}
            >
              <i className="align-middle" data-feather="settings"></i>
            </a>

            {/* Desktop */}
            <a
              href="#"
              className="nav-link dropdown-toggle d-none d-sm-inline-flex align-items-center"
              data-bs-toggle="dropdown"
              onClick={(e) => e.preventDefault()}
            >

              <img
                src="/img/avatars/avatar.jpg"
                className="avatar img-fluid rounded-circle me-2"
                alt="User"
                width="40"
                height="40"
              />

              <div className="d-flex flex-column lh-sm">

                {/* ✅ USERNAME */}
                <span className="fw-semibold text-dark">
                  {user?.username || user?.name || "User"}
                </span>

                {/* ROLE */}
                <small className="text-muted text-capitalize">
                  {user?.role || "Staff"}
                </small>

              </div>

            </a>

            {/* Dropdown */}
            <div className="dropdown-menu dropdown-menu-end shadow border-0">

              <button className="dropdown-item">
                <i className="align-middle me-2" data-feather="user"></i>
                Profile
              </button>

              

              <div className="dropdown-divider"></div>

              <button
                className="dropdown-item text-danger"
                onClick={handleLogout}
              >
                <i className="align-middle me-2" data-feather="log-out"></i>
                Log out
              </button>

            </div>

          </li>

        </ul>

      </div>

    </nav>

  );

}

export default Navbar;