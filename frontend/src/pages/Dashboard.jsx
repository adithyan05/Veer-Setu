
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  GraduationCap,
  FileText,
  LogOut,
  Menu,
  X,
  Mail,
  ChevronRight,
  Settings,
  Bell,
  ArrowRight,
  Award,
  Target,
  BookOpen,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Get logged-in veteran information
  const veteran = JSON.parse(
    localStorage.getItem("veerSetuVeteran") || "{}"
  );

  const fullName = veteran.full_name || veteran.fullName || "Veteran";
  const email = veteran.email || "Not available";
  const branch = veteran.branch || "Not specified";
  const rank = veteran.rank || "Not specified";

  const menuItems = [
    {
      name: "Overview",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      name: "My Profile",
      icon: UserRound,
      path: "/profile",
    },
    {
      name: "Find Jobs",
      icon: BriefcaseBusiness,
      path: "/jobs",
    },
    {
      name: "Training Courses",
      icon: GraduationCap,
      path: null,
    },
    {
      name: "My Resume",
      icon: FileText,
      path: "/resume",
    },
  ];

  const handleMenuClick = (item) => {
    setSidebarOpen(false);

    if (item.path) {
      navigate(item.path);
    } else if (item.name === "Training Courses") {
      alert("Training Courses module will be implemented next.");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("veerSetuToken");
    localStorage.removeItem("veerSetuVeteran");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="px-6 py-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center">
              <ShieldCheck size={26} />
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
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {/* Veteran Information */}
        <div className="px-6 py-6 border-b border-slate-800">
          <div className="w-12 h-12 bg-orange-500/20 text-orange-400 rounded-full flex items-center justify-center font-bold text-lg mb-3">
            {fullName.charAt(0).toUpperCase()}
          </div>

          <h3 className="font-semibold text-white">
            {fullName}
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            {rank}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {branch}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6">
          <p className="text-xs uppercase tracking-widest text-slate-500 font-bold px-3 mb-4">
            Main Menu
          </p>

          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => handleMenuClick(item)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    item.name === "Overview"
                      ? "bg-orange-500 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>

                  {item.name === "My Resume" && (
                    <span className="ml-auto text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded">
                      New
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-xs uppercase tracking-widest text-slate-500 font-bold px-3 mt-9 mb-4">
            Account
          </p>

          <button
            onClick={() => navigate("/profile")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <Settings size={19} />
            Account Settings
          </button>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">

        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-700"
            >
              <Menu size={25} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Dashboard
              </h2>
              <p className="text-xs text-slate-500">
                Welcome back to Veer Setu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800">
                {fullName}
              </p>
              <p className="text-xs text-slate-500">
                Veteran Member
              </p>
            </div>

            <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              {fullName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">

          {/* Welcome Banner */}
          <section className="bg-slate-950 rounded-2xl p-7 md:p-10 text-white relative overflow-hidden mb-8">
            <div className="absolute right-0 top-0 w-72 h-72 bg-orange-500/10 rounded-full -translate-y-1/2 translate-x-1/3" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-orange-400 text-xs font-bold tracking-widest uppercase mb-3">
                Welcome to Veer Setu
              </p>

              <h1 className="text-3xl md:text-4xl font-bold leading-tight">
                Welcome back, {fullName}!
              </h1>

              <p className="text-slate-300 text-sm md:text-base mt-4 leading-relaxed">
                Your service built a legacy. Continue your next chapter
                by exploring civilian career opportunities, upgrading
                your skills, and building your professional profile.
              </p>

              <button
                onClick={() => navigate("/profile")}
                className="mt-7 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-lg font-semibold text-sm flex items-center gap-2 transition"
              >
                View My Profile
                <ArrowRight size={17} />
              </button>
            </div>
          </section>

          {/* Overview Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

            {/* Profile Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <UserRound size={23} />
                </div>

                <span className="text-xs font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Registered
                </span>
              </div>

              <h3 className="font-bold text-slate-900 mt-5">
                Veteran Profile
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Manage your personal and service information.
              </p>

              <button
                onClick={() => navigate("/profile")}
                className="mt-5 text-sm text-orange-600 font-semibold flex items-center gap-2 hover:underline"
              >
                View Profile
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Jobs Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <BriefcaseBusiness size={23} />
              </div>

              <h3 className="font-bold text-slate-900 mt-5">
                Job Opportunities
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Explore civilian career opportunities matching your skills.
              </p>

              <button
                onClick={() => navigate("/jobs")}
                className="mt-5 text-sm text-orange-600 font-semibold flex items-center gap-2 hover:underline"
              >
                Find Jobs
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Training Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                <GraduationCap size={23} />
              </div>

              <h3 className="font-bold text-slate-900 mt-5">
                Skill Development
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Upgrade your professional skills through training courses.
              </p>

              <button
                onClick={() =>
                  alert("Training Courses module will be implemented next.")
                }
                className="mt-5 text-sm text-orange-600 font-semibold flex items-center gap-2 hover:underline"
              >
                Explore Courses
                <ChevronRight size={16} />
              </button>
            </div>
          </section>

          {/* Resume and Career Development */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

            {/* Resume Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                  <FileText size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Resume Builder
                  </h3>
                  <p className="text-xs text-slate-500">
                    Create your civilian professional resume
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 mt-5 leading-relaxed">
                Generate a professional resume using your registered
                service details, qualifications and skills. Edit your
                information and download it as a PDF.
              </p>

              <button
                onClick={() => navigate("/resume")}
                className="mt-5 bg-orange-500 text-white px-5 py-3 rounded-lg text-sm font-semibold hover:bg-orange-600 flex items-center gap-2 transition"
              >
                Build My Resume
                <ArrowRight size={17} />
              </button>
            </div>

            {/* Career Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center">
                  <Target size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Career Development
                  </h3>
                  <p className="text-xs text-slate-500">
                    Plan your next professional chapter
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 mt-5 leading-relaxed">
                Explore opportunities that recognize your leadership,
                discipline, operational experience and professional skills.
              </p>

              <button
                onClick={() => navigate("/jobs")}
                className="mt-5 text-orange-600 text-sm font-semibold flex items-center gap-2 hover:underline"
              >
                Explore Opportunities
                <ArrowRight size={17} />
              </button>
            </div>
          </section>

          {/* Veteran Profile Details */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8 mb-8">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-7">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Your Service Profile
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Your registered veteran information
                </p>
              </div>

              <button
                onClick={() => navigate("/profile")}
                className="text-sm text-orange-600 font-semibold hover:underline"
              >
                Edit Profile →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Full Name
                </p>
                <p className="font-semibold text-slate-800">
                  {fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Email Address
                </p>
                <p className="font-semibold text-slate-800 break-all">
                  {email}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Service Branch
                </p>
                <p className="font-semibold text-slate-800">
                  {branch}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-2">
                  Last Held Rank
                </p>
                <p className="font-semibold text-slate-800">
                  {rank}
                </p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="text-center text-xs text-slate-500 py-5">
            © {new Date().getFullYear()} Veer Setu. Empowering Veterans,
            Enabling New Beginnings.
          </footer>

        </main>
      </div>
    </div>
  );
}

export default Dashboard;
