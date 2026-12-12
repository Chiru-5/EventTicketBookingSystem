import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminRoute() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#F5F6F8] px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#172B4D]">Access denied</h1>
          <p className="mt-2 text-[#64748B]">
            You do not have permission to view this page.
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

  return <Outlet />;
}

export default AdminRoute;
