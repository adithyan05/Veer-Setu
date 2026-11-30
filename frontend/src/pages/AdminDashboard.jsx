
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  UserCheck,
  TrendingUp,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchDashboard = async () => {
    const token = localStorage.getItem("veerSetuAdminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/api/admin/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStats(response.data);

      const savedAdmin = localStorage.getItem("veerSetuAdmin");
      if (savedAdmin) {
        setAdmin(JSON.parse(savedAdmin));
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
        "Unable to load dashboard statistics. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("veerSetuAdminToken");
    localStorage.removeItem("veerSetuAdmin");
    navigate("/admin/login");
  };

  const statCards = [
    {
      title: "Registered Veterans",
      value: stats?.total_veterans ?? 0,
      icon: Users,
      color: "blue",
      description: "Total veteran accounts",
    },
    {
      title: "Active Jobs",
      value: stats?.total_active_jobs ?? 0,
      icon: BriefcaseBusiness,
      color: "purple",
      description: "Available job listings",
    },
    {
      title: "Applications",
      value: stats?.total_applications ?? 0,
      icon: FileText,
      color: "orange",
      description: "Total job applications",
    },
    {
      title: "Pending Applications",
      value: stats?.pending_applications ?? 0,
      icon: Clock,
      color: "yellow",
      description: "Awaiting review",
    },
  ];

  const applicationStatuses = [
    {
      title: "Pending",
      value: stats?.pending_applications ?? 0,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Shortlisted",
      value: stats?.shortlisted_applications ?? 0,
      icon: UserCheck,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Selected",
      value: stats?.selected_applications ?? 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Rejected",
      value: stats?.rejected_applications ?? 0,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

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
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white flex flex-col transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-700 p-2 rounded-lg">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wide">VEER SETU</h1>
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
              const active = item.name === "Overview";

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
                Admin Dashboard
              </h2>
              <p className="text-xs md:text-sm text-slate-500">
                Manage the Veer Setu platform
              </p>
            </div>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 md:p-8">

          {/* Welcome section */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-slate-800">
              Welcome back, {admin?.full_name?.split(" ")[0] || "Admin"}!
            </h3>
            <p className="text-slate-500 mt-1">
              Here's an overview of your veteran career platform.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              <p className="font-medium">{error}</p>
              <button
                onClick={fetchDashboard}
                className="underline text-sm mt-2"
              >
                Try again
              </button>
            </div>
          )}

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {statCards.map((card) => {
              const Icon = card.icon;

              const colorStyles = {
                blue: "bg-blue-100 text-blue-700",
                purple: "bg-purple-100 text-purple-700",
                orange: "bg-orange-100 text-orange-700",
                yellow: "bg-yellow-100 text-yellow-700",
              };

              return (
                <div
                  key={card.title}
                  className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 font-medium">
                        {card.title}
                      </p>

                      <h3 className="text-3xl font-bold text-slate-800 mt-3">
                        {loading ? "..." : card.value}
                      </h3>
                    </div>

                    <div className={`p-3 rounded-xl ${colorStyles[card.color]}`}>
                      <Icon size={25} />
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-4">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Application status */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                <TrendingUp size={21} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-800">
                  Application Overview
                </h3>
                <p className="text-sm text-slate-500">
                  Current job application status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {applicationStatuses.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="border border-slate-200 rounded-xl p-5 flex items-center gap-4"
                  >
                    <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                      <Icon size={23} />
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">
                        {item.title}
                      </p>
                      <h4 className="text-2xl font-bold text-slate-800">
                        {loading ? "..." : item.value}
                      </h4>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              Platform Management
            </h3>

            <p className="text-sm text-slate-500 mb-6">
              Access the management sections of Veer Setu.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => navigate("/admin/veterans")}
                className="text-left border border-slate-200 hover:border-blue-400 hover:bg-blue-50 rounded-xl p-5 transition"
              >
                <Users className="text-blue-700 mb-3" size={26} />
                <h4 className="font-semibold text-slate-800">
                  Manage Veterans
                </h4>
                <p className="text-sm text-slate-500 mt-1">
                  View registered veteran profiles.
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/jobs")}
                className="text-left border border-slate-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl p-5 transition"
              >
                <BriefcaseBusiness className="text-purple-700 mb-3" size={26} />
                <h4 className="font-semibold text-slate-800">
                  Manage Jobs
                </h4>
                <p className="text-sm text-slate-500 mt-1">
                  Create and manage job listings.
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/applications")}
                className="text-left border border-slate-200 hover:border-orange-400 hover:bg-orange-50 rounded-xl p-5 transition"
              >
                <FileText className="text-orange-700 mb-3" size={26} />
                <h4 className="font-semibold text-slate-800">
                  Manage Applications
                </h4>
                <p className="text-sm text-slate-500 mt-1">
                  Review applications and update status.
                </p>
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            © 2026 Veer Setu | Veteran Career Transition Platform
          </p>

        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
