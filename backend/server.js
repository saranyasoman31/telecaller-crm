const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

/* ROUTES */
const authRoutes = require("./routes/authRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const userRoutes = require("./routes/userRoutes");
const leadRoutes = require("./routes/leads");
const dashboardRoutes = require("./routes/dashboard");
const adminDashboardRoutes =require("./routes/adminDashboard");
const leadstatusRoutes =require("./routes/leadStatus");

app.use("/api", leadstatusRoutes);
app.use("/api", adminDashboardRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", userRoutes);

/* API ROUTES */
app.use("/api/auth", authRoutes);
app.use("/api", uploadRoutes);
app.use("/api", leadRoutes);
app.use("/uploads", express.static("uploads"));

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("API Running...");
});

/* SERVER */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});