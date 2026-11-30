
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jsPDF } from "jspdf";

import {
  ArrowLeft,
  Download,
  FileText,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  Save,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const emptyResume = {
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
  professional_summary: "",
};

function generateSummary(profile) {
  const rank = profile.rank || "Veteran";
  const branch = profile.branch || "Armed Forces";
  const years = profile.service_years || "several";

  const experience = profile.service_description
    ? profile.service_description
    : "leadership, discipline, teamwork and operational responsibilities";

  const skills = profile.skills || "professional operations";

  return `${rank} with ${years} years of service in the ${branch}. Brings experience in ${experience}. Core capabilities include ${skills}. Interested in applying military experience to civilian opportunities in ${profile.preferred_roles || "operations and management"}.`;
}

function Resume() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resume, setResume] = useState(emptyResume);

  const fetchProfile = useCallback(async () => {
    const token = localStorage.getItem("veerSetuToken");

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.get(`${API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const profile = response.data;

      const mappedProfile = {
        full_name: profile.full_name || "",
        email: profile.email || "",
        branch: profile.branch || "",
        rank: profile.rank || "",
        service_years: profile.service_years ?? "",
        service_description: profile.service_description || "",
        skills: profile.skills || "",
        education: profile.education || "",
        certifications: profile.certifications || "",
        preferred_roles: profile.preferred_roles || "",
        preferred_location: profile.preferred_location || "",
      };

      setResume({
        ...mappedProfile,
        professional_summary: generateSummary(mappedProfile),
      });

      // Keep local profile information synchronized.
      const storedVeteran = JSON.parse(
        localStorage.getItem("veerSetuVeteran") || "{}"
      );

      localStorage.setItem(
        "veerSetuVeteran",
        JSON.stringify({
          ...storedVeteran,
          ...mappedProfile,
        })
      );
    } catch (err) {
      console.error("Resume profile loading error:", err);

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
  }, [navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setResume((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveProfile = async () => {
    const token = localStorage.getItem("veerSetuToken");

    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await axios.put(
        `${API_URL}/api/auth/me`,
        {
          full_name: resume.full_name,
          branch: resume.branch,
          rank: resume.rank,
          service_years: Number(resume.service_years),
          service_description: resume.service_description,
          skills: resume.skills,
          education: resume.education,
          certifications: resume.certifications,
          preferred_roles: resume.preferred_roles,
          preferred_location: resume.preferred_location,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess("Profile information saved successfully.");
    } catch (err) {
      console.error("Profile save error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to save profile information."
      );
    }
  };

  const downloadResume = () => {
    setDownloading(true);
    setError("");
    setSuccess("");

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      const addHeading = (heading) => {
        if (y > 260) {
          doc.addPage();
          y = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(220, 90, 35);
        doc.text(heading.toUpperCase(), margin, y);

        y += 7;
        doc.setDrawColor(220, 220, 220);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
      };

      const addParagraph = (text) => {
        if (!text) return;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(55, 65, 81);

        const lines = doc.splitTextToSize(
          String(text),
          contentWidth
        );

        for (const line of lines) {
          if (y > 275) {
            doc.addPage();
            y = 20;
          }

          doc.text(line, margin, y);
          y += 5;
        }

        y += 5;
      };

      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42);
      doc.text(resume.full_name || "Veteran", margin, y);

      y += 9;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);

      doc.text(
        `${resume.email} | ${resume.preferred_location}`,
        margin,
        y
      );

      y += 10;

      addHeading("Professional Summary");
      addParagraph(resume.professional_summary);

      addHeading("Military Service Experience");
      addParagraph(
        `${resume.rank} | ${resume.branch} | ${resume.service_years} years of service`
      );
      addParagraph(resume.service_description);

      addHeading("Core Skills");
      addParagraph(resume.skills);

      addHeading("Education");
      addParagraph(resume.education);

      if (resume.certifications.trim()) {
        addHeading("Certifications");
        addParagraph(resume.certifications);
      }

      addHeading("Career Interests");
      addParagraph(`Preferred Roles: ${resume.preferred_roles}`);
      addParagraph(`Preferred Location: ${resume.preferred_location}`);

      const totalPages = doc.internal.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);

        doc.text("Generated using Veer Setu", margin, 287);
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth - margin,
          287,
          { align: "right" }
        );
      }

      const fileName = `${
        resume.full_name.trim().replace(/\s+/g, "_") || "Veteran"
      }_Resume.pdf`;

      doc.save(fileName);
      setSuccess("Your resume PDF has been generated.");
    } catch (err) {
      console.error("PDF generation error:", err);
      setError("Unable to generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <LoaderCircle
          size={40}
          className="animate-spin text-orange-500"
        />
        <p className="ml-3 text-slate-600">Loading your profile...</p>
      </div>
    );
  }

  const Field = ({ label, name, rows = 1 }) => (
    <div className="mb-5">
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label}
      </label>

      {rows === 1 ? (
        <input
          name={name}
          value={resume[name]}
          onChange={handleChange}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400"
        />
      ) : (
        <textarea
          name={name}
          rows={rows}
          value={resume[name]}
          onChange={handleChange}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 resize-y"
        />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold">VEER SETU</h1>
              <p className="text-xs text-slate-400">
                Veteran Resume Builder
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
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest font-bold text-orange-600 mb-2">
            Career Development
          </p>
          <h2 className="text-3xl font-bold text-slate-900">
            Resume Builder
          </h2>
          <p className="text-slate-500 mt-2">
            Build a professional civilian resume using your veteran
            profile. Review and edit your information before downloading.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex gap-3">
            <AlertCircle className="text-red-600 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex gap-3">
            <CheckCircle className="text-green-600 shrink-0" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="text-orange-500" size={23} />
              <div>
                <h3 className="font-bold text-slate-900">
                  Edit Resume Information
                </h3>
                <p className="text-xs text-slate-500">
                  Update your details before downloading.
                </p>
              </div>
            </div>

            <Field label="Full Name" name="full_name" />
            <Field label="Email Address" name="email" />
            <Field label="Service Branch" name="branch" />
            <Field label="Last Rank Served" name="rank" />
            <Field label="Years of Service" name="service_years" />
            <Field label="Professional Summary" name="professional_summary" rows={5} />
            <Field label="Service Experience" name="service_description" rows={5} />
            <Field label="Core Skills" name="skills" rows={4} />
            <Field label="Education" name="education" rows={3} />
            <Field label="Certifications" name="certifications" rows={3} />
            <Field label="Preferred Job Roles" name="preferred_roles" rows={2} />
            <Field label="Preferred Location" name="preferred_location" />

            <button
              onClick={saveProfile}
              className="w-full bg-slate-800 text-white py-3 rounded-lg font-semibold hover:bg-slate-700 flex items-center justify-center gap-2"
            >
              <Save size={18} />
              Save Profile Information
            </button>

            <button
              onClick={fetchProfile}
              className="w-full mt-3 border border-slate-300 text-slate-700 py-3 rounded-lg font-semibold hover:bg-slate-50 flex items-center justify-center gap-2"
            >
              <RefreshCw size={17} />
              Reload Original Profile
            </button>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-fit lg:sticky lg:top-5">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-slate-900">
                  Resume Preview
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Live preview of your resume.
                </p>
              </div>
              <FileText className="text-orange-500" size={24} />
            </div>

            <div className="border border-slate-200 rounded-lg p-6 md:p-8 bg-white min-h-[700px]">
              <h1 className="text-2xl font-bold text-slate-900">
                {resume.full_name || "Your Name"}
              </h1>
              <p className="text-sm text-slate-500 mt-2 break-words">
                {resume.email}
              </p>
              <p className="text-sm text-slate-500">
                {resume.preferred_location}
              </p>

              <div className="border-b-2 border-orange-500 my-5" />

              <h3 className="font-bold text-orange-600 text-sm uppercase mb-2">
                Professional Summary
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {resume.professional_summary}
              </p>

              <h3 className="font-bold text-orange-600 text-sm uppercase mt-7 mb-2">
                Military Service Experience
              </h3>
              <p className="text-sm font-semibold text-slate-800">
                {resume.rank} | {resume.branch}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {resume.service_years} years of service
              </p>
              <p className="text-sm text-slate-700 mt-3 whitespace-pre-line">
                {resume.service_description}
              </p>

              <h3 className="font-bold text-orange-600 text-sm uppercase mt-7 mb-2">
                Core Skills
              </h3>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {resume.skills}
              </p>

              <h3 className="font-bold text-orange-600 text-sm uppercase mt-7 mb-2">
                Education
              </h3>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {resume.education}
              </p>

              {resume.certifications.trim() && (
                <>
                  <h3 className="font-bold text-orange-600 text-sm uppercase mt-7 mb-2">
                    Certifications
                  </h3>
                  <p className="text-sm text-slate-700 whitespace-pre-line">
                    {resume.certifications}
                  </p>
                </>
              )}

              <h3 className="font-bold text-orange-600 text-sm uppercase mt-7 mb-2">
                Career Interests
              </h3>
              <p className="text-sm text-slate-700">
                {resume.preferred_roles}
              </p>
              <p className="text-sm text-slate-700 mt-2">
                {resume.preferred_location}
              </p>
            </div>

            <button
              onClick={downloadResume}
              disabled={downloading}
              className="w-full mt-5 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {downloading ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Download size={19} />
              )}
              {downloading ? "Generating PDF..." : "Download Resume PDF"}
            </button>
          </section>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-500 py-6">
        © {new Date().getFullYear()} Veer Setu. Empowering Veterans,
        Enabling New Beginnings.
      </footer>
    </div>
  );
}

export default Resume;
