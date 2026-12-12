import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="bg-white px-4 py-4 shadow-sm sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <Link to="/events" className="text-2xl font-bold text-[#172B4D]">
          Evently
        </Link>

        <div className="flex flex-wrap items-center gap-4 sm:gap-8">
          <Link
            to="/events"
            className="font-medium text-[#64748B] transition hover:text-[#4263EB]"
          >
            Explore
          </Link>

          <Link
            to="/my-bookings"
            className="font-medium text-[#64748B] transition hover:text-[#4263EB]"
          >
            My Bookings
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="font-medium text-[#64748B] transition hover:text-[#4263EB]"
            >
              Admin
            </Link>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#172B4D]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-[#64748B] transition hover:border-red-200 hover:text-red-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="font-medium text-[#64748B] transition hover:text-[#4263EB]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="font-medium text-[#64748B] transition hover:text-[#4263EB]"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
