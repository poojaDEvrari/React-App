import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPut } from "../utils/axiosInstance";
import { toast } from "react-toastify";
import { FaArrowLeft, FaEnvelope, FaPhone, FaSignOutAlt } from "react-icons/fa";
import { AiOutlineSetting, AiOutlineAppstore } from "react-icons/ai";
import Footer from "./Footer";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [editLoading, setEditLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiGet("/api/auth/me");
        if (res.data.success) setUser(res.data.user);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  // Handle opening edit modal and initialize form
  const handleEditClick = () => {
    setEditForm({
      name: user.name,
      phone: user.phone,
    });
    setShowEdit(true);
  };

  // Handle form input changes
  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // Handle form submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!editForm.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!editForm.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    if (editForm.phone.length < 10) {
      toast.error("Phone number must be at least 10 digits");
      return;
    }

    setEditLoading(true);
    try {
      const res = await apiPut("/api/user/update-info", {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
      });

      if (res.data.success) {
        // Update user state with new data
        setUser(res.data.user);
        // Update localStorage if it exists
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          localStorage.setItem("user", JSON.stringify(res.data.user));
        }
        toast.success(res.data.message || "Profile updated successfully!");
        setShowEdit(false);
      } else {
        toast.error(res.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update profile"
      );
    } finally {
      setEditLoading(false);
    }
  };

  if (!user)
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#FFEAEA" }}
      >
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-10 w-10 text-primary-600 mb-4"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p className="text-neutral-600">Loading profile...</p>
        </div>
      </div>
    );

  return (
    <div
      className="min-h-screen pb-24 -mt-[76px] pt-[76px]"
      style={{ backgroundColor: "#FFEAEA" }}
    >
      <div className="w-full max-w-7xl mx-auto px-4">
        <div className="mx-auto w-full max-w-2xl">
          <div className="bg-white p-8 rounded-3xl shadow-elevated animate-slide-up">
            {/* Header section with back, title, and logout */}
            <div className="relative flex items-center justify-between mb-6 pb-6 border-b border-neutral-200">
              {/* Back button - left aligned */}
              <button
                onClick={() => navigate(-1)}
                className="text-neutral-700 p-2 hover:bg-neutral-100 rounded-lg transition-all active:scale-95"
                aria-label="Go back"
              >
                <FaArrowLeft size={20} />
              </button>

              {/* Centered title */}
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 via-orange-600 to-amber-600 bg-clip-text text-transparent absolute left-1/2 transform -translate-x-1/2">
                👤 My Profile 👤
              </h1>

              {/* Logout button - right aligned */}
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                  window.dispatchEvent(new Event("logout"));
                  window.dispatchEvent(new Event("cart-updated"));
                  navigate("/home");
                }}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-all active:scale-95 border-2 shadow-sm font-semibold"
                style={{
                  backgroundColor: "rgb(238, 34, 37)",
                  borderColor: "rgb(200, 20, 22)",
                }}
                aria-label="Logout"
              >
                <FaSignOutAlt size={16} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-orange-100 flex items-center justify-center overflow-hidden shadow-soft border-4 border-white mb-4 animate-scale-pulse">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-4xl font-bold text-primary-600">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                {user.name}
              </h2>
              <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-1.5 rounded-full mb-6">
                <span className="text-sm font-semibold">BUYER</span>
              </div>

              <div className="w-full space-y-4 bg-neutral-50 rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                    <FaEnvelope className="text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-neutral-500 font-medium">
                      Email Address
                    </div>
                    <div className="text-neutral-900 font-medium">
                      {user.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                    <FaPhone className="text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-neutral-500 font-medium">
                      Phone Number
                    </div>
                    <div className="text-neutral-900 font-medium">
                      {user.phone}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-white rounded-3xl shadow-elevated overflow-hidden">
            <div className="flex border-b border-neutral-200">
              <button
                className={`flex-1 py-4 flex items-center justify-center gap-2 font-semibold transition-all ${
                  activeTab === "overview"
                    ? "text-primary-600 border-b-2 border-primary-600 bg-primary-50/50"
                    : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50"
                }`}
                onClick={() => setActiveTab("overview")}
              >
                <AiOutlineAppstore size={20} />
                <span>Overview</span>
              </button>
              <button
                className={`flex-1 py-4 flex items-center justify-center gap-2 font-semibold transition-all ${
                  activeTab === "settings"
                    ? "text-primary-600 border-b-2 border-primary-600 bg-primary-50/50"
                    : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50"
                }`}
                onClick={() => setActiveTab("settings")}
              >
                <AiOutlineSetting size={20} />
                <span>Settings</span>
              </button>
            </div>

            <div className="p-6">
              {activeTab === "overview" ? (
                <div>
                  <h3 className="font-semibold text-lg text-neutral-900 mb-4">
                    Account Status
                  </h3>
                  <div>
                    {user.isActive ? (
                      <div className="p-5 rounded-2xl bg-success-50 border border-success-200 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-success-500 flex items-center justify-center shadow-soft">
                          <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <div>
                          <div className="font-bold text-success-700 text-lg">
                            Active Account
                          </div>
                          <div className="text-success-600 text-sm">
                            Your account is in good standing
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 rounded-2xl bg-neutral-100 border border-neutral-200">
                        <div className="font-semibold text-neutral-700">
                          Inactive
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleEditClick}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-neutral-50 transition-all active:scale-[0.98] group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 group-hover:bg-primary-200 transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-neutral-900">
                        Edit Profile
                      </div>
                      <div className="text-sm text-neutral-500">
                        Update your name and mobile number
                      </div>
                    </div>
                    <div className="text-neutral-300 group-hover:text-neutral-400 transition-colors">
                      ›
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/terms-of-service")}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-neutral-50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center text-success-600 group-hover:bg-success-200 transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-neutral-900">
                        Terms of Service
                      </div>
                      <div className="text-sm text-neutral-500">
                        terms and conditions
                      </div>
                    </div>
                    <div className="text-neutral-300 group-hover:text-neutral-400 transition-colors">
                      ›
                    </div>
                  </button>

                  <button
                    onClick={() => navigate("/privacy-policy")}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-neutral-50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-secondary-100 flex items-center justify-center text-secondary-600 group-hover:bg-secondary-200 transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-neutral-900">
                        Privacy
                      </div>
                      <div className="text-sm text-neutral-500">
                        privacy policy
                      </div>
                    </div>
                    <div className="text-neutral-300 group-hover:text-neutral-400 transition-colors">
                      ›
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-float animate-scale-in">
            <h3 className="text-2xl font-bold text-neutral-900 mb-6">
              Edit Profile
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditChange}
                  className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="Enter your mobile number"
                  required
                />
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  className="flex-1 py-3 text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl font-semibold transition-all active:scale-95"
                  disabled={editLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-soft"
                >
                  {editLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Saving...
                    </span>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div>
        <Footer />
      </div>
    </div>
  );
};

export default Profile;
