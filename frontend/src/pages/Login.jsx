
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowLeft,
  LogIn,
  LoaderCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        {
          email: form.email.trim(),
          password: form.password
        }
      );

      // Save the login token for authenticated requests.
      localStorage.setItem("veerSetuToken", response.data.access_token);
      localStorage.setItem(
        "veerSetuVeteran",
        JSON.stringify(response.data.veteran)
      );

      navigate("/dashboard");
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">

      <div className="w-full max-w-md">

        <Link
          to="/"
          className="mb-8 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-950"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg sm:p-10">

          <div className="mb-8 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-950 text-amber-400">
              <ShieldCheck size={34} />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-blue-950">
              Welcome Back
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in to continue your journey with Veer Setu.
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-5 text-slate-400"
                />

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Enter your registered email"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-5 text-slate-400"
                />

                <input
                  required
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Enter your password"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-6 py-4 font-bold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn size={19} />
                  Login
                </>
              )}
            </button>

          </form>

          <div className="mt-7 border-t border-slate-200 pt-6 text-center">

            <p className="text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-amber-700 hover:underline"
              >
                Register here
              </Link>
            </p>

          </div>

        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          VEER SETU — Your Service. Your Skills. Your Next Chapter.
        </p>

      </div>
    </div>
  );
}

export default Login;
