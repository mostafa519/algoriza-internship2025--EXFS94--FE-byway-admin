"use client";
import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { CategoryAtom, instructorsAtom, FILES_BASE_URL } from "../Service/ByWay.API";
import { toast } from "react-toastify";

import axios from "axios";

const CourseModel = ({ mode = "add", course, onClose, refreshList }) => {
  const isView = mode === "view";
  const isUpdate = mode === "update";
  const isAdd = mode === "add";

  const [categories] = useAtom(CategoryAtom);
  const [instructors] = useAtom(instructorsAtom);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: 0,
    rate: 0,
    imageFile: null,
    imageUrl: "",
    durationInHours: 1,
    level: "",
    lectureCount: 1,
    startDate: "",
    endDate: "",
    categoryId: "",
    instructorId: "",
  });

  // Prefill form on update/view
  useEffect(() => {
    if (!course) return;
    setForm({
      name: course.name || "",
      description: course.description || "",
      price: course.price || 0,
      rate: course.rate || 0,
      imageFile: null,
      imageUrl: course.imageFile
        ? course.imageFile.startsWith("http")
          ? course.imageFile
          : `${FILES_BASE_URL}${course.imageFile}`
        : "/default-avatar.png",
      durationInHours: course.durationInHours || 1,
      level: course.level || "",
      lectureCount: course.lectureCount || 1,
      startDate: course.startDate?.split("T")[0] || "",
      endDate: course.endDate?.split("T")[0] || "",
      categoryId: course.categoryId || "",
      instructorId: course.instructorId || "",
    });
  }, [course]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm(prev => ({ ...prev, [name]: files?.[0] || value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm(prev => ({ ...prev, imageFile: file, imageUrl: URL.createObjectURL(file) }));
  };

const handleSubmit = async () => {
  if (loading) return;
  setLoading(true);

  try {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    let dataToSend;

    if (form.imageFile instanceof File) {
      // Send FormData for new image
      dataToSend = new FormData();
      const fields = {
        id: isUpdate ? course.id : undefined,
        name: form.name,
        description: form.description,
        price: form.price,
        rate: form.rate,
        durationInHours: form.durationInHours,
        level: form.level,
        lectureCount: form.lectureCount,
        startDate: form.startDate ? `${form.startDate}T00:00:00` : null,
        endDate: form.endDate ? `${form.endDate}T00:00:00` : null,
        categoryId: form.categoryId,
        instructorId: form.instructorId,
      };
      Object.entries(fields).forEach(([k, v]) => {
        if (v !== undefined && v !== null) dataToSend.append(k, v);
      });
      dataToSend.append("ImageFile", form.imageFile);
    } else {
      // Send JSON when no new file
      dataToSend = {
        id: isUpdate ? course.id : undefined,
        name: form.name,
        description: form.description,
        price: form.price,
        rate: form.rate,
        durationInHours: form.durationInHours,
        level: form.level,
        lectureCount: form.lectureCount,
        startDate: form.startDate ? `${form.startDate}T00:00:00` : null,
        endDate: form.endDate ? `${form.endDate}T00:00:00` : null,
        categoryId: form.categoryId,
        instructorId: form.instructorId,
        imageFile: null, // do not send URL
      };
      headers["Content-Type"] = "application/json";
    }

    // ✅ Send request
    await axios({
      method: isAdd ? "post" : "put",
      url: isAdd
        ? "https://mustafa3li-001-site1.qtempurl.com/api/Course"
        : `https://mustafa3li-001-site1.qtempurl.com/api/Course/${course.id}`,
      data: dataToSend,
      headers,
    });

    toast.success(`✅ Course ${isAdd ? "added" : "updated"} successfully`);
    refreshList?.();
    onClose();
  } catch (err) {
    console.error("❌ Course save error:", err.response || err);
    toast.error("❌ Failed to save course. Check required fields or auth.");
  } finally {
    setLoading(false);
  }
};




  const handleDelete = async () => {
    if (!course?.id || !confirm("Are you sure you want to delete this course?")) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`https://mustafa3li-001-site1.qtempurl.com/api/Course/${course.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success("✅ Course deleted successfully");
      refreshList?.();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 overflow-auto p-6">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl p-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <h2 className="text-3xl font-bold text-gray-800">
            {isAdd ? "Add New Course" : isUpdate ? "Update Course" : "View Course"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-600 text-3xl transition">
            ✕
          </button>
        </div>

        {/* Page 1 */}
        {page === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col items-center mb-6">
              <div className="relative w-40 h-40 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shadow-sm">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Course" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <span className="text-gray-400">No Image</span>
                )}
                {!isView && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                )}
              </div>
              {!isView && <p className="text-sm text-gray-500 mt-2">Click to upload image</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Course Name</label>
                <input
                  name="name"
                  placeholder="Enter course name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-2 text-gray-700">Level</label>
                <select
                  name="level"
                  value={form.level}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">Select Level</option>
                  {levels.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-2 text-gray-700">Description</label>
              <textarea
                name="description"
                placeholder="Enter a short description"
                value={form.description}
                onChange={handleChange}
                disabled={isView || loading}
                className="w-full border rounded-xl p-3 text-lg min-h-[150px] focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Duration (hours)</label>
                <input
                  name="durationInHours"
                  type="number"
                  value={form.durationInHours}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Number of Lectures</label>
                <input
                  name="lectureCount"
                  type="number"
                  value={form.lectureCount}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setPage(2)}
                className="px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition text-lg"
                disabled={loading}
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {/* Page 2 */}
        {page === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Price</label>
                <input
                  name="price"
                  type="number"
                  value={form.price}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Rate (0–5)</label>
                <input
                  name="rate"
                  type="number"
                  min={0}
                  max={5}
                  value={form.rate}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2 text-gray-700">Start Date</label>
                <input
                  name="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-gray-700">End Date</label>
                <input
                  name="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Category</label>
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-2 text-gray-700">Instructor</label>
                <select
                  name="instructorId"
                  value={form.instructorId}
                  onChange={handleChange}
                  disabled={isView || loading}
                  className="w-full border rounded-xl p-3 text-lg focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">Select Instructor</option>
                  {instructors.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-between mt-10 gap-4">
              <button
                onClick={() => setPage(1)}
                className="px-8 py-3 border border-gray-300 rounded-xl hover:bg-gray-100 transition text-lg"
                disabled={loading}
              >
                ← Previous
              </button>

              <div className="flex gap-4">
                {!isView && isUpdate && (
                  <button
                    onClick={handleDelete}
                    className="px-8 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition text-lg"
                    disabled={loading}
                  >
                    Delete
                  </button>
                )}
                {!isView && (
                  <button
                    onClick={handleSubmit}
                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition text-lg"
                    disabled={loading}
                  >
                    {loading ? "Saving..." : isAdd ? "Add Course" : "Update Course"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseModel;
