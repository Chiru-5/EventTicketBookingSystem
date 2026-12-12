
import { useState } from "react";
import { login } from "../services/auth.service";

function Login() {
  // Store the values entered by the user.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Track whether the login request is running.
  const [isLoading, setIsLoading] = useState(false);

  // Display errors returned by the backend.
  const [error, setError] = useState("");

  // Handle form submission.
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      // Send credentials to our backend.
      await login({ email, password });

      // We'll handle JWT storage and navigation next.
    } catch {
      // Display a user-friendly error message.
      setError(
        "Invalid email or password. Please try again."
      );
    } finally {
      // Re-enable the button after the request finishes.
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F6F8] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Welcome back
          </h1>

          <p className="mt-2 text-[#64748B]">
            Login to your Evently account
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-[#172B4D]"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-[#172B4D]"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
            />
          </div>

          {error && (
            <p className="mb-4 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#4263EB] py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Login;
