
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  IndianRupee,
  ShieldCheck,
  Filter,
  X,
  Building2,
  GraduationCap,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CheckCircle,
  Send,
  FileText,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const categories = [
  "All Jobs",
  "Security",
  "Logistics",
  "Operations",
  "Training",
  "Management",
];

// Convert skill strings into comparable skill names
function normalizeSkills(value) {
  if (!value) return [];

  return value
    .split(/[,;\n]+/)
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean);
}

// Calculate match from the veteran's actual skills
function calculateMatch(veteranSkills, jobSkills) {
  const veteranSkillList = normalizeSkills(veteranSkills);
  const requiredSkillList = normalizeSkills(jobSkills);

  if (requiredSkillList.length === 0) return 0;

  const matchedSkills = requiredSkillList.filter((required) =>
    veteranSkillList.some(
      (veteran) =>
        veteran === required ||
        veteran.includes(required) ||
        required.includes(veteran)
    )
  );

  return Math.round(
    (matchedSkills.length / requiredSkillList.length) * 100
  );
}

function Jobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [veteran, setVeteran] = useState(null);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Jobs");
  const [location, setLocation] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const token = localStorage.getItem("veerSetuToken");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch jobs, veteran profile and previous applications
  const fetchData = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [jobsResponse, profileResponse, applicationsResponse] =
        await Promise.all([
          axios.get(`${API_URL}/api/jobs/`),

          axios.get(`${API_URL}/api/auth/me`, {
            headers: authHeaders,
          }),

          axios.get(`${API_URL}/api/applications/my`, {
            headers: authHeaders,
          }),
        ]);

      setJobs(jobsResponse.data);
      setVeteran(profileResponse.data);
      setApplications(applicationsResponse.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("veerSetuToken");
        localStorage.removeItem("veerSetuVeteran");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.detail ||
          "Unable to load jobs or applications. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Store applied job IDs for quick lookup
  const appliedJobIds = useMemo(() => {
    return new Set(applications.map((application) => application.job_id));
  }, [applications]);

  // Submit an application
  const handleApply = async (job) => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (appliedJobIds.has(job.id)) {
      setApplicationError("You have already applied for this job.");
      return;
    }

    setApplying(true);
    setApplicationMessage("");
    setApplicationError("");

    try {
      await axios.post(
        `${API_URL}/api/applications/${job.id}`,
        {},
        {
          headers: authHeaders,
        }
      );

      setApplicationMessage(
        "Your application has been submitted successfully!"
      );

      // Refresh application history from the backend
      const response = await axios.get(
        `${API_URL}/api/applications/my`,
        {
          headers: authHeaders,
        }
      );

      setApplications(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("veerSetuToken");
        localStorage.removeItem("veerSetuVeteran");
        navigate("/login");
        return;
      }

      if (err.response?.status === 409) {
        setApplicationError("You have already applied for this job.");
        
        // Refresh application history in case it was submitted elsewhere
        try {
          const response = await axios.get(
            `${API_URL}/api/applications/my`,
            { headers: authHeaders }
          );
          setApplications(response.data);
        } catch (refreshError) {
          console.error("Unable to refresh applications:", refreshError);
        }
      } else {
        setApplicationError(
          err.response?.data?.detail ||
            "Unable to submit your application. Please try again."
        );
      }
    } finally {
      setApplying(false);
    }
  };

  // Calculate match percentages and apply filters
  const filteredJobs = useMemo(() => {
    if (!veteran) return [];

    return jobs
      .map((job) => ({
        ...job,
        match: calculateMatch(veteran.skills, job.skills),
      }))
      .filter((job) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
          job.title.toLowerCase().includes(searchText) ||
          job.company.toLowerCase().includes(searchText) ||
          job.skills.toLowerCase().includes(searchText) ||
          job.description.toLowerCase().includes(searchText);

        const matchesCategory =
          category === "All Jobs" ||
          job.category.toLowerCase() === category.toLowerCase();

        const matchesLocation =
          !location.trim() ||
          job.location.toLowerCase().includes(location.toLowerCase());

        return matchesSearch && matchesCategory && matchesLocation;
      })
      .sort((a, b) => b.match - a.match);
  }, [jobs, veteran, search, category, location]);

  const getMatchColor = (match) => {
    if (match >= 70) return "bg-green-100 text-green-700";
    if (match >= 40) return "bg-yellow-100 text-yellow-700";
    return "bg-slate-100 text-slate-600";
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "shortlisted":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="animate-spin text-orange-500 mx-auto mb-3"
          />
          <p className="text-slate-600">
            Loading career opportunities...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold">VEER SETU</h1>
              <p className="text-xs text-slate-400">
                Veteran Career Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">
        {/* Page Heading */}
        <section className="mb-8">
          <p className="text-xs uppercase tracking-widest font-bold text-orange-600 mb-2">
            Career Opportunities
          </p>

          <h2 className="text-3xl font-bold text-slate-900">
            Find Jobs
          </h2>

          <p className="text-slate-500 mt-2">
            Discover civilian career opportunities that value your
            military experience and professional skills.
          </p>

          <p className="text-sm text-slate-600 mt-3">
            Welcome,{" "}
            <span className="font-semibold">
              {veteran?.full_name || "Veteran"}
            </span>
          </p>
        </section>

        {/* General Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="text-red-600 shrink-0" size={21} />

            <div className="flex-1">
              <p className="text-sm text-red-700">{error}</p>

              <button
                onClick={fetchData}
                className="mt-2 text-sm font-semibold text-red-700 flex items-center gap-2"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Veteran Skills Summary */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 mb-7">
          <h3 className="font-bold text-slate-800 mb-2">
            Your Professional Skills
          </h3>

          <p className="text-sm text-slate-600">
            {veteran?.skills || "No skills have been added to your profile."}
          </p>

          <button
            onClick={() => navigate("/profile")}
            className="text-sm text-orange-600 font-semibold mt-3 hover:underline"
          >
            Update My Skills →
          </button>
        </section>

        {/* Application Summary */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 mb-7">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <FileText size={19} className="text-orange-500" />
                My Job Applications
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Track the jobs you have applied for.
              </p>
            </div>

            <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-bold">
              {applications.length} Applications
            </span>
          </div>

          {applications.length === 0 ? (
            <p className="text-sm text-slate-500 mt-4">
              You haven't applied for any jobs yet.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-semibold text-slate-800">
                      {application.job_title}
                    </h4>
                    <p className="text-sm text-slate-500 mt-1">
                      {application.company} · {application.location}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Applied on:{" "}
                      {new Date(application.applied_at).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-2 rounded-full w-fit ${getStatusColor(
                      application.status
                    )}`}
                  >
                    {application.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Search */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title, company or skills..."
                className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <div className="relative">
              <MapPin
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Search by location..."
                className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mb-7">
          <div className="flex items-center gap-2 mb-4 text-slate-700">
            <Filter size={18} />
            <h3 className="font-semibold">Job Categories</h3>
          </div>

          <div className="flex gap-2 flex-wrap">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === item
                    ? "bg-orange-500 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-orange-400"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Results */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Available Opportunities
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {filteredJobs.length} jobs found
            </p>
          </div>

          <button
            onClick={fetchData}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-orange-600"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Job Cards */}
        {filteredJobs.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <Building2 size={24} />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    <span
                      className={`h-fit text-xs font-bold px-3 py-2 rounded-full ${getMatchColor(
                        job.match
                      )}`}
                    >
                      {job.match}% Match
                    </span>

                    {appliedJobIds.has(job.id) && (
                      <span className="h-fit text-xs font-bold px-3 py-2 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                        <CheckCircle size={13} />
                        Applied
                      </span>
                    )}
                  </div>
                </div>

                <h4 className="text-lg font-bold text-slate-900">
                  {job.title}
                </h4>

                <p className="text-sm text-slate-500 mt-1">
                  {job.company}
                </p>

                <div className="flex flex-wrap gap-4 mt-5 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <MapPin size={16} />
                    {job.location}
                  </span>

                  <span className="flex items-center gap-1">
                    <BriefcaseBusiness size={16} />
                    {job.experience || "Not specified"}
                  </span>

                  <span className="flex items-center gap-1">
                    <IndianRupee size={16} />
                    {job.salary_range || "Not specified"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  {normalizeSkills(job.skills).map((skill) => (
                    <span
                      key={skill}
                      className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-md"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-6 pt-5 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    {job.category}
                  </span>

                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setApplicationMessage("");
                      setApplicationError("");
                    }}
                    className="bg-slate-950 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-500 transition"
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <Search size={35} className="mx-auto text-slate-400 mb-4" />

            <h3 className="text-lg font-bold text-slate-800">
              No jobs found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Try changing your search term, location or category.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setLocation("");
                setCategory("All Jobs");
              }}
              className="mt-5 text-orange-600 font-semibold text-sm"
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex justify-between items-center">
              <h3 className="font-bold text-lg">
                Job Details
              </h3>

              <button
                onClick={() => setSelectedJob(null)}
                className="p-2 rounded-full hover:bg-slate-100"
                aria-label="Close job details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {selectedJob.title}
                  </h2>

                  <p className="text-slate-500 mt-2">
                    {selectedJob.company}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-sm font-bold px-3 py-2 rounded-lg ${getMatchColor(
                    selectedJob.match
                  )}`}
                >
                  {selectedJob.match}% Match
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-7">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <MapPin size={19} className="text-orange-500 mb-2" />
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-semibold text-slate-800 mt-1">
                    {selectedJob.location}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg">
                  <IndianRupee size={19} className="text-orange-500 mb-2" />
                  <p className="text-xs text-slate-500">Salary</p>
                  <p className="font-semibold text-slate-800 mt-1">
                    {selectedJob.salary_range || "Not specified"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg">
                  <Clock size={19} className="text-orange-500 mb-2" />
                  <p className="text-xs text-slate-500">Experience</p>
                  <p className="font-semibold text-slate-800 mt-1">
                    {selectedJob.experience || "Not specified"}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg">
                  <BriefcaseBusiness size={19} className="text-orange-500 mb-2" />
                  <p className="text-xs text-slate-500">Employment Type</p>
                  <p className="font-semibold text-slate-800 mt-1">
                    {selectedJob.employment_type || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-bold text-slate-800 mb-3">
                  Job Description
                </h4>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              <div className="mb-6">
                <h4 className="font-bold text-slate-800 mb-3">
                  Required Skills
                </h4>

                <div className="flex flex-wrap gap-2">
                  {normalizeSkills(selectedJob.skills).map((skill) => (
                    <span
                      key={skill}
                      className="bg-orange-50 text-orange-700 px-3 py-2 rounded-lg text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-bold text-slate-800 mb-3">
                  Qualifications
                </h4>

                <p className="text-sm text-slate-600">
                  {selectedJob.qualifications || "Not specified"}
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">
                <GraduationCap className="text-blue-600 shrink-0" size={21} />

                <p className="text-sm text-blue-800">
                  Your match percentage is calculated by comparing
                  the skills listed in your veteran profile with
                  the skills required for this job. It is an
                  indicative match, not a hiring guarantee.
                </p>
              </div>

              {/* Application Feedback */}
              {applicationMessage && (
                <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-2">
                  <CheckCircle
                    size={20}
                    className="text-green-600 shrink-0"
                  />
                  <p className="text-sm text-green-700">
                    {applicationMessage}
                  </p>
                </div>
              )}

              {applicationError && (
                <div className="mt-5 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-2">
                  <AlertCircle
                    size={20}
                    className="text-red-600 shrink-0"
                  />
                  <p className="text-sm text-red-700">
                    {applicationError}
                  </p>
                </div>
              )}

              {/* Apply Button */}
              <button
                onClick={() => handleApply(selectedJob)}
                disabled={
                  applying || appliedJobIds.has(selectedJob.id)
                }
                className={`w-full mt-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                  appliedJobIds.has(selectedJob.id)
                    ? "bg-green-100 text-green-700 cursor-not-allowed"
                    : applying
                    ? "bg-slate-400 text-white cursor-wait"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
              >
                {applying ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Submitting Application...
                  </>
                ) : appliedJobIds.has(selectedJob.id) ? (
                  <>
                    <CheckCircle size={19} />
                    Already Applied
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Apply Now
                  </>
                )}
              </button>

              <button
                onClick={() => setSelectedJob(null)}
                className="w-full mt-3 bg-slate-950 text-white py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center text-xs text-slate-500 py-6">
        © {new Date().getFullYear()} Veer Setu. Empowering Veterans,
        Enabling New Beginnings.
      </footer>
    </div>
  );
}

export default Jobs;
