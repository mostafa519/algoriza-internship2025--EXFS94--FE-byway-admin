"use client";
import { useEffect, useState, memo, useCallback } from "react";
import { toast } from "react-toastify";
import { FaEye, FaEdit, FaTrash, FaBell } from "react-icons/fa";
import api, { FILES_BASE_URL, instructorsAtom } from "../Service/ByWay.API";
import { useAtom } from "jotai";
import InstructorModal from "../Models/InstuctorModel";

const InstructorsSection = () => {
  const [instructors, setInstructors] = useAtom(instructorsAtom);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 9;

  const fetchInstructors = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/Instructor");
      setInstructors(res.data);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch instructors");
    } finally {
      setLoading(false);
    }
  }, [setInstructors]);

  useEffect(() => {
    fetchInstructors();
  }, [fetchInstructors]);

   
const handleDelete = (id) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-2 p-4 bg-white rounded-lg shadow-lg w-full max-w-md mx-auto">
          <span className="text-gray-700 font-medium text-center">
            Are you sure you want to delete this instructor?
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
                 await api.delete(`/Instructor/${id}`);
                  toast.success("🗑️ Course deleted!");
                  fetchInstructors();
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
  // Filter by search
  const filtered = instructors.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.jobTitle.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / limit);
  const startIndex = (page - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between text-xl md:text-2xl font-bold pb-4 border-b gap-2 md:gap-0">
        <div>
          <h1>Instructors</h1>
          <p className="text-sm text-gray-500 mt-1 font-normal">
            Dashboard / Instructors
          </p>
        </div>
        <FaBell className="text-gray-600 cursor-pointer hover:text-black" />
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl shadow p-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">Instructors</h2>
            <span className="bg-gray-200 text-gray-700 text-sm px-3 py-1 rounded-full">
              {instructors.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                setModalMode("add");
                setSelected(null);
              }}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 flex-shrink-0"
            >
              ➕ Add Instructor
            </button>

            <input
              type="text"
              placeholder="Search by name or expertise..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border rounded-lg w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-4 text-left">Image</th>
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-left">Job Title</th>
                <th className="py-3 px-4 text-left">Rate</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-gray-500 italic">
                    Loading...
                  </td>
                </tr>
              ) : paginated.length ? (
                paginated.map((inst) => (
                  <tr key={inst.id} className="border-t hover:bg-gray-50">
                    <td className="py-2 px-4">
                      <img
                        src={
                          inst.imageFile?.startsWith("http")
                            ? inst.imageFile
                            : inst.imageFile
                            ? `${FILES_BASE_URL}${inst.imageFile}`
                            : "/default-avatar.png"
                        }
                        alt={inst.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    </td>
                    <td className="py-2 px-4">{inst.name}</td>
                    <td className="py-2 px-4">{inst.jobTitle}</td>
                    <td className="py-2 px-4">{inst.rate ? "⭐".repeat(inst.rate) : "—"}</td>
                    <td className="py-2 px-4 flex gap-3 flex-wrap">
                      <FaEye
                        className="text-blue-500 cursor-pointer hover:scale-110"
                        onClick={() => {
                          setSelected(inst);
                          setModalMode("view");
                        }}
                      />
                      <FaEdit
                        className="text-green-500 cursor-pointer hover:scale-110"
                        onClick={() => {
                          setSelected(inst);
                          setModalMode("update");
                        }}
                      />
                      <FaTrash
                        className="text-red-500 cursor-pointer hover:scale-110"
                        onClick={() => handleDelete(inst.id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-gray-500 italic">
                    No instructors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-6 overflow-x-auto">
            <button
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              ←
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => handlePageChange(i + 1)}
                className={`px-3 py-1 border rounded whitespace-nowrap ${
                  page === i + 1 ? "bg-indigo-500 text-white" : "bg-white"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              →
            </button>
          </div>
        )}

        {/* Modal */}
        {modalMode && (
          <InstructorModal
            mode={modalMode}
            title="Instructor"
            entity={selected}
            onClose={() => {
              setModalMode(null);
              setSelected(null);
            }}
            refreshList={fetchInstructors}
          />
        )}
      </div>
    </div>
  );
};

export default memo(InstructorsSection);
