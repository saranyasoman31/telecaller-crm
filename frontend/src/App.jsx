import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./assets/css/app.css";
import "./assets/js/app.js";

import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import UserManagement from "./pages/UserManagement";
import LeadList from "./pages/LeadList";
import UserDashboard from "./pages/UserDashboard";
import LeadProfile from "./pages/LeadProfile";
import LeadStatusReport from "./pages/LeadStatusReport";
import UserwiseCall from "./pages/UserwiseCall";
import Pending from "./pages/Pending";
import Callhistory from "./pages/Callhistory";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <Upload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user-management"
          element={
            <ProtectedRoute>
              <UserManagement />
            </ProtectedRoute>
          }
        />
<Route
  path="/lead-list"
  element={
    <ProtectedRoute>
      <LeadList />
    </ProtectedRoute>
  }
/>
<Route
  path="/user-dashboard"
  element={
    <ProtectedRoute>
      <UserDashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/lead-profile/:id"
  element={
    <ProtectedRoute>
      <LeadProfile />
    </ProtectedRoute>
  }
/>
<Route
  path="/lead-status-report"
  element={<LeadStatusReport />}
/>
<Route
  path="/user-call-report"
  element={<UserwiseCall />}
/>
<Route
  path="/followup-pending-report"
  element={<Pending />}
/>
<Route
  path="/user-call-history"
  element={<Callhistory />}
/>
      </Routes>

    </BrowserRouter>
  );
}

export default App;