// App.jsx
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import CoursesSection from "./Courses/Courses";
import DashboardSection from "./Dashboard/DashboardSection";
import LoginPage from "./Form/Login/LoginPage";
import InstructorsSection from "./Instructors/Instructors";
import NavbarSection from "./Navbar/Navbar";
import "./index.css";
import { ToastContainer } from "react-toastify";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ✅ Check token in localStorage when app loads
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // ✅ Handle logout (used in Navbar)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
  };

  return (
    <BrowserRouter>
      {isAuthenticated ? (
        <div className="flex">
          {/* Sidebar */}
          <NavbarSection setIsAuthenticated={setIsAuthenticated} onLogout={handleLogout} />

          {/* Main Content */}
          <div className="flex-1 bg-gray-50 min-h-screen p-6 md:ml-64 transition-all duration-300">
            <Routes>
              <Route path="/" element={<DashboardSection />} />
              <Route path="/instructors" element={<InstructorsSection />} />
              <Route path="/courses" element={<CoursesSection />} />
              {/* Prevent access to login when already authenticated */}
              <Route path="/login" element={<Navigate to="/" />} />
              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
           
          </div>
        </div>
      ) : (
        <Routes>
          {/* Login page */}
          <Route
            path="/login"
            element={<LoginPage setIsAuthenticated={setIsAuthenticated} />}
          /> 
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}
       <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </BrowserRouter>
  );
}

export default App;
