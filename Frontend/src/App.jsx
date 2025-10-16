import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Import pages
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import DashboardOptions from "./pages/Dashboard/DashboardOptions";
import BloodRequest from "./pages/Options/BloodRequest";
import DonorRegistration from "./pages/Options/DonorRegistration";
import UpdateData from "./pages/Options/UpdateData";
import UserProfile from "./pages/Options/UserProfile";
import UserRequests from "./pages/Options/UserRequests"; // ✅ import new page
import EligibleDonors from "./pages/Options/EligibleDonors";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard layout with nested routes */}
        <Route path="/dashboard" element={<Dashboard />}>
          {/* Default child route (shown at /dashboard) */}
          <Route index element={<DashboardOptions />} />  
          <Route path="profile" element={<UserProfile />} />
          {/* Nested pages */}
          <Route path="blood-request" element={<BloodRequest />} />
          <Route path="donor-registration" element={<DonorRegistration />} />
          <Route path="update-data" element={<div>Under Progress</div>} />
          <Route path="my-requests" element={<UserRequests />} /> {/* ✅ My Requests */}
          <Route path="eligible-donors" element={<EligibleDonors/>}/>

          
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
