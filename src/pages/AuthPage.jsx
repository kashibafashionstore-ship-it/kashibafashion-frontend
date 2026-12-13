import { useEffect, useState } from "react";
import { api } from "../api";
import Spinner from "../components/Spinner";

const box = "h-12 w-full rounded-xl border border-gray-200 bg-white px-3";

export default function AuthPage() {
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [f, setF] = useState({
    name: "",
    mobile: "",
    password: "",
    role: "seller",
    code: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupAllowed, setSignupAllowed] = useState(true);

  useEffect(() => {
    // Public endpoint (no token). If it fails, keep the previous behaviour (signup shown).
    api("/auth/signup-status")
      .then((r) => {
        const on = r.data?.signupEnabled !== false;
        setSignupAllowed(on);
        if (!on) setSignup(false);
      })
      .catch(() => {});
  }, []);

  const input = (k, label, type = "text", extra = {}) => (
    <input
      className={box}
      type={type}
      placeholder={label}
      aria-label={label}
      value={f[k]}
      onChange={(e) => setF({ ...f, [k]: e.target.value })}
      {...extra}
    />
  );

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const r = await api(
        `/auth/${signup && signupAllowed ? "signup" : "login"}`,
        "POST",
        f,
      );
      localStorage.setItem("pos_token", r.token);
      localStorage.setItem("pos_user", JSON.stringify(r.user));
      location.hash = "/";
      location.reload();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 p-4 pt-16">
      <h1 className="text-xl font-bold">{signup ? "Sign up" : "Log in"}</h1>

      {signup && (
        <>
          <select
            className={box}
            value={f.role}
            onChange={(e) => setF({ ...f, role: e.target.value })}
          >
            <option value="seller">Seller</option>
            <option value="admin">Admin</option>
          </select>

          {input("name", "Name")}

          {f.role === "admin" &&
            input(
              "code",
              "Admin code (not needed for first admin)",
              "password",
            )}
        </>
      )}

      {input("mobile", "Mobile number (10 digits)", "tel", {
        inputMode: "numeric",
        autoComplete: "tel",
        maxLength: 14,
      })}

      {/* Password field with show/hide eye button */}
      <div className="relative">
        <input
          className={`${box} pr-12`}
          type={showPassword ? "text" : "password"}
          placeholder="Password (8+ characters)"
          aria-label="Password"
          autoComplete={signup ? "new-password" : "current-password"}
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          aria-label={showPassword ? "Hide password" : "Show password"}
          title={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            // Eye off icon
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3l18 18" />
              <path d="M10.58 10.58a2 2 0 002.83 2.83" />
              <path d="M9.88 5.09A10.94 10.94 0 0112 4.8c5 0 9.27 3.11 11 7.2a11.8 11.8 0 01-4.17 5.1" />
              <path d="M6.61 6.61A11.8 11.8 0 001 12c.75 1.7 2.05 3.2 3.75 4.38A10.94 10.94 0 0012 19.2" />
            </svg>
          ) : (
            // Eye icon
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white disabled:opacity-70"
      >
        {loading && <Spinner />}
        {loading
          ? signup
            ? "Creating account…"
            : "Logging in…"
          : signup
            ? "Create account"
            : "Log in"}
      </button>

      {(signupAllowed || signup) && (
        <button
          type="button"
          className="w-full text-sm text-green-700"
          onClick={() => {
            setSignup(!signup);
            setShowPassword(false);
          }}
        >
          {signup ? "Have an account? Log in" : "New here? Sign up"}
        </button>
      )}
    </form>
  );
}
