import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function Register() {
  const { register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await register(fullName, email, password);
      const from = location.state?.from;
      navigate(
        from ? `${from.pathname}${from.search}${from.hash}` : "/events",
        { replace: true },
      );
    } catch (registerError) {
      setError(
        registerError.response?.data?.message ||
          "Account registration could not be completed.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl"
      >
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-purple-700">
          Join EventHive
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-950">
          Create your attendee account
        </h1>
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">
            {error}
          </p>
        )}
        <label className="mt-6 block font-semibold text-slate-700" htmlFor="name">
          Full name
        </label>
        <input
          id="name"
          autoComplete="name"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
        />
        <label className="mt-5 block font-semibold text-slate-700" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
        />
        <label
          className="mt-5 block font-semibold text-slate-700"
          htmlFor="password"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
        />
        <button
          type="submit"
          disabled={saving}
          className="mt-7 w-full rounded-xl bg-purple-700 px-5 py-3 font-bold text-white disabled:opacity-60"
        >
          {saving ? "Creating account…" : "Create account"}
        </button>
        <p className="mt-5 text-center text-slate-600">
          Already registered?{" "}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-bold text-purple-700"
          >
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}

export default Register;
