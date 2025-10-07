"use client";
import { useState, useEffect } from "react";
import  { CategoryAtom, FILES_BASE_URL } from "../Service/ByWay.API";
import { useAtom } from "jotai";
import { toast } from "react-toastify";
import axios from "axios";

const InstructorModal = ({ mode = "add", title, onClose, entity, refreshList }) => {
  const isView = mode === "view";
  const isUpdate = mode === "update";
  const isAdd = mode === "add";
  const [categories] = useAtom(CategoryAtom);

  const [form, setForm] = useState({
    id: 0,
    name: "",
    jobTitle: "",
    description: "",
    rate: 0,
    imageFile: null, // file object
    imageUrl: "",    // preview or existing image URL
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Prefill form for update/view
  useEffect(() => {
    if (entity) {
      setForm({
        id: entity.id || 0,
        name: entity.name || "",
        jobTitle: entity.jobTitle || "",
        description: entity.description || "",
        rate: entity.rate || 0,
        imageFile: null,
        imageUrl: entity.imageFile
          ? entity.imageFile.startsWith("http")
            ? entity.imageFile
            : `${FILES_BASE_URL}${entity.imageFile}`
          : "",
      });
    }
  }, [entity]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setForm(prev => ({ ...prev, imageFile: file, imageUrl: URL.createObjectURL(file) }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.jobTitle.trim()) newErrors.jobTitle = "Job Title is required";
    if (form.description.length > 500) newErrors.description = "Description max 500 chars";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async () => {
  if (!validate()) {
    toast.error("Please fix validation errors.");
    return;
  }

  setLoading(true);
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Unauthorized: No token found");

    const payload = new FormData();

    if (isUpdate) payload.append("Id", form.id); // <-- Include ID for update
    payload.append("Name", form.name);
    payload.append("JobTitle", form.jobTitle);
    payload.append("Description", form.description || "");
    payload.append("Rate", form.rate);

    if (form.imageFile) payload.append("ImageFile", form.imageFile);

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data"
      }
    };

    if (isAdd) {
      await axios.post("https://mustafa3li-001-site1.qtempurl.com/api/Instructor", payload, config);
      toast.success("Instructor added successfully");
    } else {
      await axios.put(`https://mustafa3li-001-site1.qtempurl.com/api/Instructor/${form.id}`, payload, config);
      toast.success("Instructor updated successfully");
    }

    refreshList?.();
    onClose();

  } catch (err) {
    console.error("Instructor save error:", err.response?.data || err);
    toast.error(err.response?.data?.message || err.message || "Failed to save instructor.");
  } finally {
    setLoading(false);
  }
};




  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b pb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
            {isAdd ? `Add ${title}` : isUpdate ? `Update ${title}` : `View ${title}`}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-black text-2xl font-bold">✕</button>
        </div>

        {/* Image */}
        <div className="flex justify-center mb-6">
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shadow-md">
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="Preview" className="w-full h-full rounded-full object-cover" />
            ) : <span className="text-gray-400">No image</span>}
            {!isView && (
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            )}
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
          <div>
            <label className="block text-gray-700 font-medium mb-1 sm:mb-2">Name</label>
            <input
              name="name"
              placeholder="Instructor name"
              value={form.name}
              onChange={handleChange}
              disabled={isView || loading}
              className={`w-full border rounded-xl p-2 sm:p-3 text-sm sm:text-lg focus:ring-2 focus:ring-indigo-500 ${errors.name ? "border-red-500" : ""}`}
            />
            {errors.name && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1 sm:mb-2">Job Title</label>
            <select
              name="jobTitle"
              value={form.jobTitle}
              onChange={handleChange}
              disabled={isView || loading}
              className={`w-full border rounded-xl p-2 sm:p-3 text-sm sm:text-lg focus:ring-2 focus:ring-indigo-500 ${errors.jobTitle ? "border-red-500" : ""}`}
            >
              <option value="">Select a job title</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            {errors.jobTitle && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.jobTitle}</p>}
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-700 font-medium">Rating:</span>
          {[1,2,3,4,5].map(star => (
            <span
              key={star}
              onClick={() => !isView && setForm({ ...form, rate: star })}
              className={`cursor-pointer text-xl sm:text-2xl ${star <= form.rate ? "text-yellow-500" : "text-gray-300"}`}
            >★</span>
          ))}
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-1 sm:mb-2">Description</label>
          <textarea
            name="description"
            placeholder="Write something about this instructor..."
            value={form.description}
            onChange={handleChange}
            disabled={isView || loading}
            rows={4}
            className={`w-full border rounded-xl p-2 sm:p-3 text-sm sm:text-lg focus:ring-2 focus:ring-indigo-500 ${errors.description ? "border-red-500" : ""}`}
          />
          {errors.description && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.description}</p>}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium"
          >
            Cancel
          </button>
          {!isView && (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2 rounded-xl bg-black text-white font-semibold hover:bg-gray-800 transition-all"
            >
              {loading ? "Saving..." : isUpdate ? "Update" : "Add"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstructorModal;
