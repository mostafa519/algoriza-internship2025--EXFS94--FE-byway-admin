import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaChalkboardTeacher,
  FaBook,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";

export default function NavbarSection({ setIsAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "/", label: "Dashboard", icon: <FaTachometerAlt /> },
    { id: "/instructors", label: "Instructors", icon: <FaChalkboardTeacher /> },
    { id: "/courses", label: "Courses", icon: <FaBook /> },
  ];

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out?");
    if (!confirmLogout) return;

    localStorage.removeItem("user");
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <>
      {/* زر الهامبرجر يظهر فقط في الموبايل */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="text-2xl text-gray-700"
        >
          <FaBars />
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-screen w-64 bg-white border-r shadow-sm flex flex-col z-40 transform transition-transform duration-300 
          ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* زر الإغلاق في الموبايل */}
        <div className="flex items-center justify-between p-6 border-b md:hidden">
          <span className="text-2xl font-bold text-indigo-600">
            By<span className="text-gray-800">Way</span>
          </span>
          <button onClick={() => setIsOpen(false)} className="text-2xl">
            <FaTimes />
          </button>
        </div>

        {/* Logo */}
        <div className="hidden md:block p-6 text-2xl font-bold text-indigo-600 border-b">
          By<span className="text-gray-800">Way</span>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.id;

            return (
              <Link
                key={item.id}
                to={item.id}
                onClick={() => setIsOpen(false)} // يقفل المنيو بعد الضغط
                className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-left transition 
                  ${
                    isActive
                      ? "bg-indigo-100 text-indigo-600 font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }
                `}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 rounded-lg text-left 
                       text-white bg-red-500 hover:bg-red-600 transition mt-6"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </>
  );
}
