
import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LoaderCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  branch: "",
  rank: "",
  serviceYears: "",
  serviceDescription: "",
  skills: "",
  education: "",
  certifications: "",
  preferredRoles: "",
  preferredLocation: ""
};

function Register() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.branch || !form.rank) {
      setError("Please select your service branch and rank.");
      return;
    }

    if (!form.serviceYears || Number(form.serviceYears) < 1) {
      setError("Please enter valid years of service.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        branch: form.branch,
        rank: form.rank,
        serviceYears: Number(form.serviceYears),
        serviceDescription: form.serviceDescription.trim(),
        skills: form.skills.trim(),
        education: form.education.trim(),
        certifications: form.certifications.trim(),
        preferredRoles: form.preferredRoles.trim(),
        preferredLocation: form.preferredLocation.trim()
      };

      const response = await axios.post(
        `${API_URL}/api/auth/register`,
        payload
      );

      if (response.status === 201) {
        setSubmitted(true);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          "This email is already registered. Please use another email or log in."
        );
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError(
          "Unable to register. Please check that the backend server is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

  const labelClass = "text-sm font-semibold text-slate-700";

  const SectionHeading = ({ number, title, description, icon: Icon }) => (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
        <Icon size={22} />
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
          Section {number}
        </p>

        <h2 className="mt-1 text-xl font-bold text-blue-950">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-lg">
          <CheckCircle2
            className="mx-auto text-green-600"
            size={55}
          />

          <h1 className="mt-5 text-2xl font-bold text-blue-950">
            Registration Successful!
          </h1>

          <p className="mt-3 leading-7 text-slate-600">
            Your veteran profile has been successfully saved to the Veer Setu
            database. You can now continue to the login page.
          </p>

          <div className="mt-6 rounded-lg bg-slate-50 p-4 text-left">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Registered email
            </p>

            <p className="mt-1 font-semibold text-blue-950">
              {form.email}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="flex flex-1 items-center justify-center rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white transition hover:bg-blue-900"
            >
              Login Now
            </Link>

            <Link
              to="/"
              className="flex flex-1 items-center justify-center rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-950 p-3 text-amber-400">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide text-blue-950">
                VEER SETU
              </h1>

              <p className="text-xs text-slate-500">
                Veteran Career Platform
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-950"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Page Heading */}
      <section className="bg-blue-950 px-6 py-12 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-amber-400">
          Join Veer Setu
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white md:text-4xl">
          Begin Your Next Chapter
        </h1>

        <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-300">
          Tell us about your service, experience and skills.
          We will help connect your military experience with civilian opportunities.
        </p>
      </section>

      {/* Registration Form */}
      <main className="mx-auto max-w-4xl px-5 py-12">

        <div className="mb-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <strong>Important:</strong> Provide accurate information about your
          military service, qualifications and experience. Your details will
          be used to create your professional civilian resume.
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-10"
        >

          {/* Personal Information */}
          <section>
            <SectionHeading
              number="01"
              title="Personal Information"
              description="Enter your basic account and personal details."
              icon={User}
            />

            <div className="grid gap-5 md:grid-cols-2">

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Full Name *
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={150}
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Address *
                </label>

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Password *
                </label>

                <input
                  required
                  type="password"
                  minLength={8}
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Confirm Password *
                </label>

                <input
                  required
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Re-enter your password"
                />
              </div>

            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Military Information */}
          <section>
            <SectionHeading
              number="02"
              title="Military Service Details"
              description="Tell us about your Armed Forces service."
              icon={ShieldCheck}
            />

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Service Branch *
                </label>

                <select
                  required
                  name="branch"
                  value={form.branch}
                  onChange={updateField}
                  className={inputClass}
                >
                  <option value="">Select your branch</option>
                  <option value="Indian Army">Indian Army</option>
                  <option value="Indian Navy">Indian Navy</option>
                  <option value="Indian Air Force">Indian Air Force</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Last Rank Held *
                </label>

                <select
                  required
                  name="rank"
                  value={form.rank}
                  onChange={updateField}
                  className={inputClass}
                >
                  <option value="">Select your rank</option>

                  <optgroup label="Indian Army">
                    <option>Sepoy</option>
                    <option>Naik</option>
                    <option>Havildar</option>
                    <option>Naib Subedar</option>
                    <option>Subedar</option>
                    <option>Subedar Major</option>
                    <option>Lieutenant</option>
                    <option>Captain</option>
                    <option>Major</option>
                    <option>Lieutenant Colonel</option>
                    <option>Colonel</option>
                    <option>Brigadier</option>
                    <option>Major General</option>
                    <option>Lieutenant General</option>
                    <option>General</option>
                  </optgroup>

                  <optgroup label="Indian Navy">
                    <option>Leading Seaman</option>
                    <option>Petty Officer</option>
                    <option>Chief Petty Officer</option>
                    <option>Master Chief Petty Officer</option>
                    <option>Sub Lieutenant</option>
                    <option>Lieutenant</option>
                    <option>Lieutenant Commander</option>
                    <option>Commander</option>
                    <option>Captain</option>
                    <option>Commodore</option>
                    <option>Rear Admiral</option>
                    <option>Vice Admiral</option>
                    <option>Admiral</option>
                  </optgroup>

                  <optgroup label="Indian Air Force">
                    <option>Aircraftman</option>
                    <option>Leading Aircraftman</option>
                    <option>Corporal</option>
                    <option>Sergeant</option>
                    <option>Junior Warrant Officer</option>
                    <option>Warrant Officer</option>
                    <option>Master Warrant Officer</option>
                    <option>Flying Officer</option>
                    <option>Flight Lieutenant</option>
                    <option>Squadron Leader</option>
                    <option>Wing Commander</option>
                    <option>Group Captain</option>
                    <option>Air Commodore</option>
                    <option>Air Vice Marshal</option>
                    <option>Air Marshal</option>
                    <option>Air Chief Marshal</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Years of Service *
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  max="60"
                  name="serviceYears"
                  value={form.serviceYears}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Example: 20"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Service Experience
                </label>

                <textarea
                  name="serviceDescription"
                  value={form.serviceDescription}
                  onChange={updateField}
                  rows={4}
                  className={inputClass}
                  placeholder="Describe your responsibilities, appointments, achievements and areas of service..."
                />
              </div>

            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Skills and Education */}
          <section>
            <SectionHeading
              number="03"
              title="Skills and Qualifications"
              description="Help us understand your capabilities and qualifications."
              icon={GraduationCap}
            />

            <div className="space-y-5">

              <div>
                <label className={labelClass}>
                  Military and Professional Skills *
                </label>

                <textarea
                  required
                  name="skills"
                  value={form.skills}
                  onChange={updateField}
                  rows={4}
                  className={inputClass}
                  placeholder="Example: Leadership, logistics, administration, security, communication, technical maintenance..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Educational Qualifications *
                </label>

                <textarea
                  required
                  name="education"
                  value={form.education}
                  onChange={updateField}
                  rows={3}
                  className={inputClass}
                  placeholder="Enter degrees, diplomas and educational qualifications..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Certifications and Training
                </label>

                <textarea
                  name="certifications"
                  value={form.certifications}
                  onChange={updateField}
                  rows={3}
                  className={inputClass}
                  placeholder="Enter relevant certifications and training courses..."
                />
              </div>

            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Career Preferences */}
          <section>
            <SectionHeading
              number="04"
              title="Career Preferences"
              description="Tell us what kind of civilian career you are interested in."
              icon={BriefcaseBusiness}
            />

            <div className="space-y-5">

              <div>
                <label className={labelClass}>
                  Preferred Job Roles *
                </label>

                <textarea
                  required
                  name="preferredRoles"
                  value={form.preferredRoles}
                  onChange={updateField}
                  rows={3}
                  className={inputClass}
                  placeholder="Example: Operations Manager, Logistics Manager, Security Manager, Administration..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Preferred Job Location *
                </label>

                <div className="relative">
                  <MapPin
                    className="absolute left-4 top-5 text-slate-400"
                    size={18}
                  />

                  <input
                    required
                    name="preferredLocation"
                    value={form.preferredLocation}
                    onChange={updateField}
                    className={`${inputClass} pl-11`}
                    placeholder="Example: Delhi, Chandigarh, Punjab, Anywhere in India"
                  />
                </div>
              </div>

            </div>
          </section>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-6 py-4 font-bold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Registering...
              </>
            ) : (
              <>
                Complete Registration
                <ArrowRight size={19} />
              </>
            )}
          </button>

          <p className="text-center text-sm text-slate-500">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-bold text-amber-700 hover:underline"
            >
              Login here
            </Link>
          </p>

          <p className="text-center text-xs text-slate-400">
            Your information will be used for career recommendations and resume creation.
          </p>

        </form>
      </main>
    </div>
  );
}

export default Register;
