
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  FileText,
  LogOut,
  Search,
  RefreshCw,
  Menu,
  X,
  Eye,
  MapPin,
  Award,
  GraduationCap,
  CalendarDays,
  Mail,
  User,
  Filter,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function AdminVeterans() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [veterans, setVeterans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [selectedVeteran, setSelectedVeteran] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch veterans from backend
  const fetchVeterans = async (searchValue = "", branchValue = "") => {
    const token = localStorage.getItem("veerSetuAdminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/api/admin/veterans`,
        {
          params: {
            search: searchValue,
            branch: branchValue,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (Array.isArray(response.data)) {
        setVeterans(response.data);
      } else {
        setVeterans([]);
        setError("Unexpected response received from the server.");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("veerSetuAdminToken");
        localStorage.removeItem("veerSetuAdmin");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.detail ||
        "Unable to retrieve veteran records."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load all veterans when page opens
  useEffect(() => {
    const savedAdmin = localStorage.getItem("veerSetuAdmin");

    if (savedAdmin) {
      try {
        setAdmin(JSON.parse(savedAdmin));
      } catch {
        setAdmin(null);
      }
    }

    fetchVeterans("", "");
  }, []);

  // Search and filter
  const handleSearch = (e) => {
    e.preventDefault();
    fetchVeterans(search, branch);
  };

  // Clear filters
  const handleClear = () => {
    setSearch("");
    setBranch("");
    fetchVeterans("", "");
  };

  // Refresh records
  const handleRefresh = () => {
    fetchVeterans(search, branch);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("veerSetuAdminToken");
    localStorage.removeItem("veerSetuAdmin");
    navigate("/admin/login");
  };

  // Initials
  const getInitials = (name) => {
    return (name || "V")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const navigationItems = [
    { name: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
    { name: "Veterans", icon: Users, path: "/admin/veterans" },
    { name: "Jobs", icon: BriefcaseBusiness, path: "/admin/jobs" },
    { name: "Applications", icon: FileText, path: "/admin/applications" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-700 p-2 rounded-lg">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h1 className="font-bold text-lg">VEER SETU</h1>
              <p className="text-xs text-slate-400">Admin Portal</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = item.name === "Veterans";

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setSidebarOpen(false);
                    navigate(item.path);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                    active
                      ? "bg-blue-700 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center">
              <ShieldCheck size={21} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {admin?.full_name || "Administrator"}
              </p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-red-400 hover:bg-slate-800 px-4 py-3 rounded-lg text-sm"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white h-20 border-b border-slate-200 px-5 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-600"
            >
              <Menu size={25} />
            </button>

            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">
                Veteran Management
              </h2>
              <p className="text-xs md:text-sm text-slate-500">
                Manage registered military veterans
              </p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 md:p-8">

          {/* Welcome */}
          <div className="mb-7">
            <h3 className="text-2xl font-bold text-slate-800">
              Registered Veterans
            </h3>
            <p className="text-slate-500 mt-1">
              View and search veteran profiles registered on Veer Setu.
            </p>
          </div>

          {/* Search */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
            <form
              onSubmit={handleSearch}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Search Veterans
                </label>

                <div className="relative">
                  <Search
                    size={19}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Military Branch
                </label>

                <div className="relative">
                  <Filter
                    size={17}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">All Branches</option>
                    <option value="Indian Army">Indian Army</option>
                    <option value="Indian Navy">Indian Navy</option>
                    <option value="Indian Air Force">Indian Air Force</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={loading}
                  className="border border-slate-300 text-slate-600 hover:bg-slate-50 px-6 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  Clear Filters
                </button>
              </div>
            </form>
          </div>

          {/* Record count */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Matching Records</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-1">
                {loading ? "..." : veterans.length}
              </h3>
            </div>
            <div className="bg-blue-100 text-blue-700 p-4 rounded-xl">
              <Users size={27} />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
              {error}
            </div>
          )}

          {/* Veterans table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">
                Veteran Records
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Records retrieved from the Veer Setu database.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[750px]">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Veteran</th>
                    <th className="px-6 py-4">Military Branch</th>
                    <th className="px-6 py-4">Rank</th>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Preferred Location</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-slate-500">
                        Loading veteran records...
                      </td>
                    </tr>
                  ) : veterans.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-slate-500">
                        No veteran records found.
                      </td>
                    </tr>
                  ) : (
                    veterans.map((veteran) => (
                      <tr
                        key={veteran.id}
                        className="hover:bg-slate-50 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
                              {getInitials(veteran.full_name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {veteran.full_name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {veteran.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          {veteran.branch}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          {veteran.rank}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          {veteran.service_years} years
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          <div className="flex items-center gap-1">
                            <MapPin size={15} className="text-slate-400" />
                            <span className="max-w-[150px] truncate">
                              {veteran.preferred_location}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => setSelectedVeteran(veteran)}
                            className="flex items-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-medium"
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 text-sm text-slate-500">
              Showing {veterans.length} matching veteran records
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            © 2026 Veer Setu | Veteran Career Transition Platform
          </p>
        </div>
      </main>

      {/* Veteran profile modal */}
      {selectedVeteran && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setSelectedVeteran(null)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-950 text-white p-6 rounded-t-2xl flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-700 rounded-full flex items-center justify-center text-xl font-bold">
                  {getInitials(selectedVeteran.full_name)}
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {selectedVeteran.full_name}
                  </h2>
                  <p className="text-slate-300 text-sm">
                    {selectedVeteran.rank} · {selectedVeteran.branch}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedVeteran(null)}
                className="text-slate-300 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                    <Mail size={17} />
                    Email Address
                  </div>
                  <p className="font-medium text-slate-800 break-all">
                    {selectedVeteran.email}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                    <CalendarDays size={17} />
                    Service Experience
                  </div>
                  <p className="font-medium text-slate-800">
                    {selectedVeteran.service_years} years
                  </p>
                </div>
              </div>

              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Military Service Description
                </h3>
                <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">
                  {selectedVeteran.service_description || "Not provided"}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <Award size={18} />
                  Skills
                </h3>
                <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">
                  {selectedVeteran.skills || "Not provided"}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <GraduationCap size={18} />
                  Education
                </h3>
                <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">
                  {selectedVeteran.education || "Not provided"}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Certifications
                </h3>
                <p className="text-sm text-slate-600 leading-7">
                  {selectedVeteran.certifications || "Not provided"}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-slate-800 mb-3">
                  Preferred Civilian Roles
                </h3>
                <p className="text-sm text-slate-600 leading-7">
                  {selectedVeteran.preferred_roles || "Not provided"}
                </p>
              </section>

              <section>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <MapPin size={18} />
                  Preferred Locations
                </h3>
                <p className="text-sm text-slate-600">
                  {selectedVeteran.preferred_location || "Not provided"}
                </p>
              </section>

              <button
                onClick={() => setSelectedVeteran(null)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-semibold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminVeterans;
