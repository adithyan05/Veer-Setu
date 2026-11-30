
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  MapPin,
  Building2,
  RefreshCw,
  IndianRupee,
  Clock,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/admin";

const emptyForm = {
  title: "",
  company: "",
  location: "",
  employment_type: "Full-time",
  category: "",
  salary_range: "",
  experience: "",
  description: "",
  skills: "",
  qualifications: "",
  is_active: true,
};

function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const token = localStorage.getItem("veerSetuAdminToken");

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // ==========================================
  // FETCH JOBS
  // ==========================================

  const fetchJobs = async (searchValue = search) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs", {
        params: searchValue.trim()
          ? { search: searchValue.trim() }
          : {},
      });

      setJobs(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Your admin session has expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.detail || "Unable to load jobs."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs("");
  }, []);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddModal = () => {
    setEditingJob(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);

    setForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      employment_type: job.employment_type || "Full-time",
      category: job.category || "",
      salary_range: job.salary_range || "",
      experience: job.experience || "",
      description: job.description || "",
      skills: job.skills || "",
      qualifications: job.qualifications || "",
      is_active: job.is_active,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingJob(null);
    setForm(emptyForm);
  };

  // ==========================================
  // CREATE / UPDATE JOB
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingJob) {
        await api.put(`/jobs/${editingJob.id}`, form);
        setSuccess("Job updated successfully.");
      } else {
        await api.post("/jobs", form);
        setSuccess("Job created successfully.");
      }

      closeModal();
      await fetchJobs();
      setSuccess(
        editingJob
          ? "Job updated successfully."
          : "New job created successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to save job."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE JOB
  // ==========================================

  const handleToggleStatus = async (job) => {
    const action = job.is_active ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this job?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.patch(`/jobs/${job.id}/status`, {
        is_active: !job.is_active,
      });

      setSuccess(`Job ${action}d successfully.`);
      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update job status."
      );
    }
  };

  // ==========================================
  // DELETE JOB
  // ==========================================

  const handleDelete = async (job) => {
    if (
      !window.confirm(
        `Delete "${job.title}" at ${job.company}? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/jobs/${job.id}`);

      setSuccess("Job deleted successfully.");
      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to delete job."
      );
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(search);
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-blue-700">
              <BriefcaseBusiness size={22} />
              <span className="text-sm font-semibold uppercase tracking-wider">
                Veer Setu Administration
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Job Management
            </h1>

            <p className="mt-2 text-slate-500">
              Create, manage and monitor employment opportunities for veterans.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            <Plus size={19} />
            Add New Job
          </button>
        </div>

        {/* NOTIFICATIONS */}

        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
            <span>{success}</span>
            <button onClick={() => setSuccess("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Jobs</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {jobs.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Jobs</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {jobs.filter((job) => job.is_active).length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Jobs</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {jobs.filter((job) => !job.is_active).length}
            </h2>
          </div>
        </div>

        {/* SEARCH */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={19}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by job title, company or location..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-700"
            >
              Search
            </button>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                fetchJobs("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={17} />
              Reset
            </button>
          </form>
        </div>

        {/* JOB LIST */}

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <RefreshCw
              className="mx-auto animate-spin text-blue-600"
              size={30}
            />
            <p className="mt-4 text-slate-500">Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <BriefcaseBusiness
              size={42}
              className="mx-auto text-slate-300"
            />
            <h3 className="mt-4 text-xl font-semibold text-slate-800">
              No jobs found
            </h3>
            <p className="mt-2 text-slate-500">
              Add a new job or try a different search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold text-slate-900">
                      {job.title}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                      <Building2 size={16} />
                      {job.company}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      job.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {job.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="my-5 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="text-blue-600" />
                    {job.location}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={16} className="text-blue-600" />
                    {job.employment_type}
                  </p>

                  <p className="flex items-center gap-2">
                    <IndianRupee size={16} className="text-blue-600" />
                    {job.salary_range}
                  </p>

                  <p className="flex items-center gap-2">
                    <BriefcaseBusiness size={16} className="text-blue-600" />
                    {job.experience}
                  </p>
                </div>

                <div className="mb-5">
                  <p className="mb-1 text-xs font-semibold uppercase text-slate-400">
                    Category
                  </p>
                  <p className="text-sm font-medium text-slate-700">
                    {job.category}
                  </p>
                </div>

                <div className="mb-5">
                  <p className="mb-1 text-xs font-semibold uppercase text-slate-400">
                    Required Skills
                  </p>
                  <p className="text-sm leading-6 text-slate-600">
                    {job.skills}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => openEditModal(job)}
                    className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleToggleStatus(job)}
                    className="flex items-center gap-2 rounded-lg bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-100"
                  >
                    <Power size={15} />
                    {job.is_active ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    onClick={() => handleDelete(job)}
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ADD / EDIT MODAL */}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

              <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingJob ? "Edit Job" : "Add New Job"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter the employment opportunity details.
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Job Title *
                    </label>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      minLength={2}
                      placeholder="e.g. Security Manager"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Company *
                    </label>
                    <input
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      required
                      minLength={2}
                      placeholder="Company name"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Location *
                    </label>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Delhi"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Employment Type *
                    </label>
                    <select
                      name="employment_type"
                      value={form.employment_type}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-blue-500"
                    >
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Contract</option>
                      <option>Temporary</option>
                      <option>Remote</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Category *
                    </label>
                    <input
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Security"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Salary Range *
                    </label>
                    <input
                      name="salary_range"
                      value={form.salary_range}
                      onChange={handleChange}
                      required
                      placeholder="e.g. ₹30,000 - ₹50,000"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Experience Required *
                    </label>
                    <input
                      name="experience"
                      value={form.experience}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 5+ years"
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                    />
                  </div>

                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Job Description *
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Describe the job responsibilities..."
                    className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Required Skills *
                  </label>
                  <textarea
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="e.g. Leadership, Team Management, Communication"
                    className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Qualifications *
                  </label>
                  <textarea
                    name="qualifications"
                    value={form.qualifications}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="Required education and qualifications..."
                    className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 accent-blue-700"
                  />
                  Publish this job as active
                </label>

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingJob
                      ? "Update Job"
                      : "Create Job"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminJobs;
