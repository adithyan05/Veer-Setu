
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  FileText,
  User,
  Briefcase,
  Calendar,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  Users,
  Filter,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const statusOptions = ["Pending", "Shortlisted", "Selected", "Rejected"];

function getStatusStyle(status) {
  switch (status) {
    case "Shortlisted":
      return "bg-blue-100 text-blue-700";
    case "Selected":
      return "bg-green-100 text-green-700";
    case "Rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("veerSetuAdminToken");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/admin/applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications(
        Array.isArray(response.data)
          ? response.data
          : response.data.applications || []
      );
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load applications. Please check your admin login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const veteran = application.veteran || {};
      const job = application.job || {};

      const searchText = [
        veteran.full_name,
        veteran.email,
        veteran.branch,
        job.title,
        job.company,
        job.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter(
        (item) => item.status === "Pending"
      ).length,
      shortlisted: applications.filter(
        (item) => item.status === "Shortlisted"
      ).length,
      selected: applications.filter(
        (item) => item.status === "Selected"
      ).length,
      rejected: applications.filter(
        (item) => item.status === "Rejected"
      ).length,
    };
  }, [applications]);

  const updateStatus = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      await axios.patch(
        `${API_URL}/api/admin/applications/${applicationId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous?.id === applicationId
          ? { ...previous, status: newStatus }
          : previous
      );
    } catch (err) {
      console.error("Error updating application:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openDetails = async (application) => {
    try {
      setSelectedApplication(application);

      const response = await axios.get(
        `${API_URL}/api/admin/applications/${application.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSelectedApplication(response.data);
    } catch (err) {
      console.error("Error fetching application details:", err);
      setError(
        err.response?.data?.detail ||
          "Could not load complete application details."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-orange-600">
              VEER SETU ADMIN PORTAL
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Application Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Review veteran job applications and manage their status.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard
            title="Total Applications"
            value={counts.total}
            icon={<FileText size={21} />}
            color="text-slate-700"
            bg="bg-slate-100"
          />

          <StatCard
            title="Pending"
            value={counts.pending}
            icon={<Clock size={21} />}
            color="text-yellow-700"
            bg="bg-yellow-100"
          />

          <StatCard
            title="Shortlisted"
            value={counts.shortlisted}
            icon={<Users size={21} />}
            color="text-blue-700"
            bg="bg-blue-100"
          />

          <StatCard
            title="Selected"
            value={counts.selected}
            icon={<CheckCircle size={21} />}
            color="text-green-700"
            bg="bg-green-100"
          />

          <StatCard
            title="Rejected"
            value={counts.rejected}
            icon={<XCircle size={21} />}
            color="text-red-700"
            bg="bg-red-100"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Search and Filter */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search veteran, job title, company or location..."
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="relative md:w-56">
              <Filter
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
              >
                <option value="All">All Statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Applications Table */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Job Applications
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {filteredApplications.length} application(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-500">
              <RefreshCw
                className="animate-spin mx-auto mb-3"
                size={25}
              />
              Loading applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="py-16 text-center">
              <FileText
                size={40}
                className="mx-auto text-slate-300 mb-3"
              />
              <h3 className="font-semibold text-slate-700">
                No applications found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Veteran</th>
                    <th className="px-6 py-4">Job Details</th>
                    <th className="px-6 py-4">Applied On</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => {
                    const veteran = application.veteran || {};
                    const job = application.job || {};

                    return (
                      <tr
                        key={application.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {veteran.full_name || "Unknown Veteran"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {veteran.email || "No email"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {veteran.branch || "Branch unavailable"}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {job.title || "Unknown Job"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {job.company || "Company unavailable"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {job.location || "Location unavailable"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(application.applied_at)}
                        </td>

                        <td className="px-6 py-4">
                          <select
                            value={application.status || "Pending"}
                            disabled={updatingId === application.id}
                            onChange={(event) =>
                              updateStatus(
                                application.id,
                                event.target.value
                              )
                            }
                            className={`rounded-full px-3 py-2 text-xs font-semibold border-0 outline-none cursor-pointer disabled:opacity-50 ${getStatusStyle(
                              application.status
                            )}`}
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => openDetails(application)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Application Details
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Application #{selectedApplication.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-7">
              {(() => {
                const veteran = selectedApplication.veteran || {};
                const job = selectedApplication.job || {};

                return (
                  <>
                    {/* Veteran Information */}
                    <section>
                      <div className="flex items-center gap-2 mb-4">
                        <User className="text-orange-600" size={20} />
                        <h3 className="font-bold text-slate-900">
                          Veteran Information
                        </h3>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <Detail label="Full Name" value={veteran.full_name} />
                        <Detail label="Email" value={veteran.email} />
                        <Detail label="Branch" value={veteran.branch} />
                        <Detail label="Rank" value={veteran.rank} />
                        <Detail
                          label="Years of Service"
                          value={veteran.service_years}
                        />
                        <Detail
                          label="Education"
                          value={veteran.education}
                        />
                        <Detail
                          label="Skills"
                          value={veteran.skills}
                        />
                        <Detail
                          label="Certifications"
                          value={veteran.certifications}
                        />
                      </div>
                    </section>

                    <hr className="border-slate-200" />

                    {/* Job Information */}
                    <section>
                      <div className="flex items-center gap-2 mb-4">
                        <Briefcase className="text-orange-600" size={20} />
                        <h3 className="font-bold text-slate-900">
                          Job Information
                        </h3>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <Detail label="Job Title" value={job.title} />
                        <Detail label="Company" value={job.company} />
                        <Detail label="Location" value={job.location} />
                        <Detail label="Category" value={job.category} />
                        <Detail
                          label="Salary Range"
                          value={job.salary_range}
                        />
                      </div>
                    </section>

                    <hr className="border-slate-200" />

                    {/* Application Information */}
                    <section>
                      <div className="flex items-center gap-2 mb-4">
                        <FileText className="text-orange-600" size={20} />
                        <h3 className="font-bold text-slate-900">
                          Application Information
                        </h3>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <Detail
                          label="Applied On"
                          value={formatDate(selectedApplication.applied_at)}
                        />
                        <Detail
                          label="Last Updated"
                          value={formatDate(selectedApplication.updated_at)}
                        />
                      </div>

                      <div className="mt-5">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                          Update Application Status
                        </label>

                        <select
                          value={selectedApplication.status || "Pending"}
                          disabled={updatingId === selectedApplication.id}
                          onChange={(event) =>
                            updateStatus(
                              selectedApplication.id,
                              event.target.value
                            )
                          }
                          className={`w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold outline-none focus:border-orange-500 ${getStatusStyle(
                            selectedApplication.status
                          )}`}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </section>
                  </>
                );
              })()}
            </div>

            <div className="border-t border-slate-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color, bg }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${bg} ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "Not available"
      : Array.isArray(value)
        ? value.join(", ")
        : String(value);

  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="text-sm font-medium text-slate-800 mt-2 break-words">
        {displayValue}
      </p>
    </div>
  );
}
