import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="bg-white px-8 py-4 shadow-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
                {/* Application logo */}
                <h1 className="text-2xl font-bold text-[#172B4D]">
                    Evently
                </h1>

                {/* Main navigation links */}
                <div className="flex items-center gap-8">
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
                </div>
            </div>
        </nav>
    );
}

export default Navbar;