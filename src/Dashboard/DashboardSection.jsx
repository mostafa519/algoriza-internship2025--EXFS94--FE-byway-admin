import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api, {
  coursesAtom,
  instructorsAtom,
  CategoryAtom,
} from "../Service/ByWay.API";
import { useAtom, useAtomValue } from "jotai";
import {
  FaChalkboardTeacher,
  FaBookOpen,
  FaLayerGroup,
  FaBell,
} from "react-icons/fa";
import { useEffect } from "react";

export default function DashboardSection() {
  const [categories, setCategories] = useAtom(CategoryAtom);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/Category/categories");
        setCategories(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, [setCategories]);
  const lineData = [
    { name: "Sep", deposits: 80, withdrawals: 50 },
    { name: "Oct", deposits: 90, withdrawals: 60 },
    { name: "Nov", deposits: 108, withdrawals: 65 },
    { name: "Dec", deposits: 95, withdrawals: 55 },
    { name: "Jan", deposits: 110, withdrawals: 70 },
  ];

  const instructors = useAtomValue(instructorsAtom);
  const courses = useAtomValue(coursesAtom);
  // dynamic if you have it

  const pieData = [
    { name: "Instructors", value: instructors.length, color: "#4338CA" },
    { name: "Categories", value: categories.length, color: "#38BDF8" },
    { name: "Courses", value: courses.length, color: "#E5E7EB" },
  ];

  const stats = [
    {
      label: "Instructors",
      value: instructors.length,
      icon: <FaChalkboardTeacher className="text-3xl text-indigo-700" />,
    },
    {
      label: "Categories",
      value: categories.length,
      icon: <FaLayerGroup className="text-3xl text-sky-400" />,
    },
    {
      label: "Courses",
      value: courses.length,
      icon: <FaBookOpen className="text-3xl text-gray-400" />,
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <h1 className="flex items-center justify-between text-xl md:text-2xl font-bold text-left pb-4 border-b">
        Dashboard
        <FaBell className="text-gray-600 cursor-pointer hover:text-black" />
      </h1>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((item, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl shadow p-4 md:p-6 flex justify-between items-center"
          >
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">{item.value}</h2>
              <p className="text-gray-500">{item.label}</p>
            </div>
            <div>{item.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Wallet Chart */}
        <div className="bg-white rounded-2xl shadow p-4 md:p-6">
          <h2 className="text-lg font-semibold">Wallet</h2>
          <p className="text-2xl md:text-3xl font-bold text-indigo-700 mt-2">
            $37.5K
          </p>
          <p className="text-green-500 text-sm">+2.45% Wallet Balance</p>
          <div className="h-48 md:h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <XAxis dataKey="name" stroke="#aaa" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="deposits"
                  stroke="#4338CA"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="withdrawals"
                  stroke="#38BDF8"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-2xl shadow p-4 md:p-6">
          <h2 className="text-lg font-semibold">Statistics</h2>
          <div className="h-48 md:h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius="80%"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs md:text-sm mt-3">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ background: item.color }}
                />
                {item.name}: {item.value}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
