import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#F5F6F8] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-5xl font-bold text-[#4263EB]">404</p>
        <h1 className="mt-4 text-2xl font-bold text-[#172B4D]">
          Page not found
        </h1>
        <p className="mt-2 text-[#64748B]">
          The page you are looking for does not exist.
        </p>
        <Link
          to="/events"
          className="mt-6 inline-block rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Events
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
