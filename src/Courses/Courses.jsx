"use client";
import { useState, useEffect, useCallback, memo } from "react";
import { FaStar, FaTrash, FaEdit, FaEye, FaBell } from "react-icons/fa";
import { useAtom } from "jotai";
import api, {
  CategoryAtom,
  coursesAtom,
  FILES_BASE_URL,
  instructorsAtom,
} from "../Service/ByWay.API";
import { toast } from "react-toastify";
import CourseModel from "../Models/CourseModel";

function CoursesSection() {
  const [courses, setCourses] = useAtom(coursesAtom);
  const [categories] = useAtom(CategoryAtom);
  const [instructors] = useAtom(instructorsAtom);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const [totalPages, setTotalPages] = useState(1);

  const [modalMode, setModalMode] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = search
        ? await api.get(`/Course/Name/${search}`)
        : await api.get("/Course/courses");
      setCourses(Array.isArray(res.data) ? res.data : []);
      setPage(1);
      setTotalPages(Math.ceil((res.data?.length || 0) / pageSize));
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  }, [search, setCourses]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleDelete = (id) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-2 p-4 bg-white rounded-lg shadow-lg w-full max-w-md mx-auto">
          <span className="text-gray-700 font-medium text-center">
            Are you sure you want to delete this course?
          </span>
          <div className="flex justify-center md:justify-end gap-2 mt-2 flex-wrap">
            <button
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
              onClick={() => toast.dismiss(t.id)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
              onClick={async () => {
                toast.dismiss(t.id);
                setLoading(true);
                try {
                  await api.delete(`/Course/${id}`);
                  toast.success("🗑️ Course deleted!");
                  fetchCourses();
                } catch (err) {
                  console.error(err);
                  toast.error("❌ Failed to delete course");
                } finally {
                  setLoading(false);
                }
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ),
      { duration: 30000, position: "top-center" }
    );
  };

  const getInstructorName = (id) => {
    const instructor = instructors.find((i) => i.id === id);
    return instructor ? instructor.name : "Unknown";
  };

  // Front-end filtering & sorting (optional, can remove if using API)
  const filteredCourses = (courses || [])
    .filter((c) => filter === "all" || c.categoryId === Number(filter))
    .sort((a, b) => {
      if (sort === "latest") return new Date(b.startDate) - new Date(a.startDate);
      if (sort === "oldest") return new Date(a.startDate) - new Date(b.startDate);
      if (sort === "low-price") return a.price - b.price;
      if (sort === "high-price") return b.price - a.price;
      return 0;
    });

  const paginatedCourses = filteredCourses.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between text-xl md:text-2xl font-bold text-left pb-4 border-b gap-2 md:gap-0">
        <div>
          <h1>Courses</h1>
          <p className="text-sm text-gray-500 mt-1 font-normal">
            Dashboard / Courses
          </p>
        </div>
        <FaBell className="text-gray-600 cursor-pointer hover:text-black" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3 flex-wrap">
        <h1 className="text-xl font-bold flex items-center gap-2">
          Courses
          <span className="text-sm bg-gray-100 px-2 py-1 rounded-full text-gray-600">
            {filteredCourses.length}
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              setModalMode("add");
              setSelectedCourse(null);
            }}
            className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 flex-shrink-0"
          >
            ➕ Add Course
          </button>

          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[150px]"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm flex-shrink-0"
          >
            <option value="all">All Categories</option>
            {Array.isArray(categories) &&
              categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm flex-shrink-0"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="low-price">Price: Low to High</option>
            <option value="high-price">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 text-left">
        {loading ? (
          <p className="col-span-full text-center text-gray-500">Loading...</p>
        ) : paginatedCourses.length ? (
          paginatedCourses.map((course, idx) => (
            <div
              key={course.id || idx}
              className="rounded-2xl shadow-lg overflow-hidden transition-all duration-500 relative bg-white text-gray-800 hover:scale-105 transform"
            >
              <div className="relative">
                <img
                  src={
                    course.imageFile?.startsWith("http")
                      ? course.imageFile
                      : `${FILES_BASE_URL}${course.imageFile}` || "/default-avatar.png"
                  }
                  alt={course.name || "Course Image"}
                  className="w-full h-40 sm:h-48 object-cover"
                />
                <span className="absolute top-2 left-2 text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-600 shadow">
                  {course.name || "N/A"}
                </span>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="text-lg font-semibold mt-3">
                  {course.name || "Untitled"}
                </h3>
                <h4 className="text-sm mb-2 text-gray-500">
                  By {getInstructorName(course.instructorId)}
                </h4>

                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={
                        i < Math.round(course.rate || 0)
                          ? "text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>

                <p className="text-sm mb-2 text-gray-500">
                  {course.durationInHours || 0}h • {course.lectureCount || 0} Lectures • {course.level || "N/A"}
                </p>

                <p className="font-bold text-indigo-600">${course.price || 0}</p>

                <div className="flex justify-around pt-3 border-t mt-2 flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      setModalMode("view");
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FaEye />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      setModalMode("update");
                    }}
                    className="text-green-500 hover:text-green-700"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-full text-center text-gray-500">
            No courses found.
          </p>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap justify-center items-center gap-2 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          ←
        </button>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setPage(i + 1)}
            className={`px-3 py-1 border rounded ${
              page === i + 1 ? "bg-indigo-500 text-white" : "bg-white"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          →
        </button>
      </div>

      {/* Course Modal */}
      {modalMode && (
        <CourseModel
          mode={modalMode}
          course={selectedCourse}
          onClose={() => {
            setModalMode(null);
            setSelectedCourse(null);
          }}
          refreshList={fetchCourses}
        />
      )}
    </div>
  );
}

export default memo(CoursesSection);
