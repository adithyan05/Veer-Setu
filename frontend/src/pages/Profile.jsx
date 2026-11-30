
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  GraduationCap,
  BriefcaseBusiness,
  Save,
  LoaderCircle,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const initialForm = {
  full_name: "",
  email: "",
  branch: "",
  rank: "",
  service_years: "",
  service_description: "",
  skills: "",
  education: "",
  certifications: "",
  preferred_roles: "",
  preferred_location: "",
};

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("veerSetuToken");

  // Load veteran profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setFormData({
          full_name: response.data.full_name || "",
          email: response.data.email || "",
          branch: response.data.branch || "",
          rank: response.data.rank || "",
          service_years: response.data.service_years ?? "",
          service_description:
            response.data.service_description || "",
          skills: response.data.skills || "",
          education: response.data.education || "",
          certifications: response.data.certifications || "",
          preferred_roles: response.data.preferred_roles || "",
          preferred_location:
            response.data.preferred_location || "",
        });
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("veerSetuToken");
          localStorage.removeItem("veerSetuVeteran");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
          "Unable to load your profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate]);

  // Update form fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Save profile changes
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const requiredFields = [
      ["full_name", "Full Name"],
      ["branch", "Service Branch"],
      ["rank", "Last Rank Held"],
      ["service_years", "Years of Service"],
      ["skills", "Professional Skills"],
      ["education", "Educational Qualifications"],
      ["preferred_roles", "Preferred Job Roles"],
      ["preferred_location", "Preferred Job Location"],
    ];

    for (const [field, label] of requiredFields) {
      if (!String(formData[field]).trim()) {
        setError(`${label} is required.`);
        return;
      }
    }

    const years = Number(formData.service_years);

    if (!Number.isInteger(years) || years < 1 || years > 60) {
      setError("Years of service must be between 1 and 60.");
      return;
    }

    const payload = {
      full_name: formData.full_name.trim(),
      branch: formData.branch,
      rank: formData.rank.trim(),
      service_years: years,
      service_description: formData.service_description.trim(),
      skills: formData.skills.trim(),
      education: formData.education.trim(),
      certifications: formData.certifications.trim(),
      preferred_roles: formData.preferred_roles.trim(),
      preferred_location: formData.preferred_location.trim(),
    };

    setSaving(true);

    try {
      const response = await axios.put(
        `${API_URL}/api/auth/me`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update locally stored veteran details
      const storedVeteran = JSON.parse(
        localStorage.getItem("veerSetuVeteran") || "{}"
      );

      localStorage.setItem(
        "veerSetuVeteran",
        JSON.stringify({
          ...storedVeteran,
          full_name: formData.full_name.trim(),
          email: formData.email,
          branch: formData.branch,
          rank: formData.rank.trim(),
        })
      );

      setSuccess(
        response.data.message || "Profile updated successfully!"
      );
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("veerSetuToken");
        localStorage.removeItem("veerSetuVeteran");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.detail ||
        "Unable to save changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Reusable input styling
  const inputClass =
    "w-full border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition bg-white";

  const labelClass =
    "block text-sm font-semibold text-slate-700 mb-2";

  const sectionClass =
    "bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8 mb-6";

  const Required = () => (
    <span className="text-red-500 ml-1">*</span>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="animate-spin text-orange-500 mx-auto mb-3"
          />
          <p className="text-slate-600 text-sm">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <header className="bg-slate-950 text-white">
        <div className="max-w-5xl mx-auto px-5 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide">
                VEER SETU
              </h1>
              <p className="text-xs text-slate-400">
                Veteran Career Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 md:px-8 py-8">

        {/* Page Title */}
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest text-orange-600 uppercase mb-2">
            Account Management
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            My Profile
          </h1>

          <p className="text-slate-500 mt-2">
            View and update your military service, qualifications
            and career preferences.
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 items-start">
            <AlertCircle className="text-red-600 shrink-0" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3 items-start">
            <CheckCircle className="text-green-600 shrink-0" size={20} />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Personal Information */}
          <section className={sectionClass}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <UserRound size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>
                  Full Name <Required />
                </label>

                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  className={`${inputClass} bg-slate-100 cursor-not-allowed`}
                  readOnly
                />

                <p className="text-xs text-slate-500 mt-2">
                  Your registered email address cannot be changed here.
                </p>
              </div>
            </div>
          </section>

          {/* Military Service Details */}
          <section className={sectionClass}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center">
                <ShieldCheck size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Military Service Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className={labelClass}>
                  Service Branch <Required />
                </label>

                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select Service Branch</option>
                  <option value="Indian Army">Indian Army</option>
                  <option value="Indian Navy">Indian Navy</option>
                  <option value="Indian Air Force">Indian Air Force</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Last Rank Held <Required />
                </label>

                <input
                  type="text"
                  name="rank"
                  value={formData.rank}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Captain, Major, Subedar"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Years of Service <Required />
                </label>

                <input
                  type="number"
                  name="service_years"
                  value={formData.service_years}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter years of service"
                  min="1"
                  max="60"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Service Experience
                </label>

                <textarea
                  name="service_description"
                  value={formData.service_description}
                  onChange={handleChange}
                  rows="4"
                  className={inputClass}
                  placeholder="Describe your responsibilities, leadership experience, operations and achievements..."
                />
              </div>
            </div>
          </section>

          {/* Skills and Qualifications */}
          <section className={sectionClass}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                <GraduationCap size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Skills and Qualifications
              </h2>
            </div>

            <div className="space-y-6">

              <div>
                <label className={labelClass}>
                  Professional Skills <Required />
                </label>

                <textarea
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="e.g. Leadership, Team Management, Logistics, Communication..."
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Educational Qualifications <Required />
                </label>

                <textarea
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Enter your degrees, diplomas and educational qualifications..."
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Certifications and Training
                </label>

                <textarea
                  name="certifications"
                  value={formData.certifications}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Enter military training, professional certifications and completed courses..."
                />
              </div>

            </div>
          </section>

          {/* Career Preferences */}
          <section className={sectionClass}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                <BriefcaseBusiness size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-800">
                Career Preferences
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className={labelClass}>
                  Preferred Job Roles <Required />
                </label>

                <textarea
                  name="preferred_roles"
                  value={formData.preferred_roles}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="e.g. Security Manager, Operations Manager, Logistics Manager..."
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Preferred Job Location <Required />
                </label>

                <textarea
                  name="preferred_location"
                  value={formData.preferred_location}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="e.g. Delhi, Chandigarh, Punjab, Anywhere in India..."
                  required
                />
              </div>

            </div>
          </section>

          {/* Save Button */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 mb-10">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-200 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded-lg bg-orange-500 text-white font-semibold flex items-center justify-center gap-2 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {saving ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={19} />
                  Save Changes
                </>
              )}
            </button>
          </div>

        </form>

        <footer className="text-center text-xs text-slate-500 pb-6">
          © {new Date().getFullYear()} Veer Setu. Empowering Veterans,
          Enabling New Beginnings.
        </footer>

      </main>
    </div>
  );
}

export default Profile;
