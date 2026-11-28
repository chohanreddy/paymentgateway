import {
  Link,
  NavLink,
  Navigate,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";

import Home from "./pages/Home";
import Venues from "./pages/Venues";
import Events from "./pages/Events";
import AdminDashboard from "./pages/AdminDashboard";
import EventDetails from "./pages/EventDetails";
import VenueDetails from "./pages/VenueDetails";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
import PaymentResult from "./pages/PaymentResult";
import MyTickets from "./pages/MyTickets";
import TicketDetails from "./pages/TicketDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import CheckIn from "./pages/CheckIn";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import useAuth from "./hooks/useAuth";
import { DEMO_MODE } from './services/demo';
import DemoPayment from './pages/DemoPayment';

function App() {
  const location = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const section = document.querySelector(location.hash);

    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location]);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "font-bold text-purple-700"
      : "font-semibold text-slate-600 hover:text-purple-700";

  const homeLinkClass =
    location.pathname === "/" && !location.hash
      ? "font-bold text-purple-700"
      : "font-semibold text-slate-600 hover:text-purple-700";

  const sectionLinkClass = (hash) =>
    location.pathname === "/" && location.hash === hash
      ? "font-bold text-purple-700"
      : "font-semibold text-slate-600 hover:text-purple-700";

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-slate-900">
      {DEMO_MODE && <div className="bg-amber-200 p-3 text-center font-bold">DEMO MODE · Fixed attendee · Simulated payments · No valid admission tickets</div>}
      <nav className="no-print sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-extrabold text-purple-700"
          >
            EventHive
            <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-extrabold tracking-[0.18em] text-indigo-700">
              PARIS
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm">
            <ScrollToTop />
            <Link to="/" className={homeLinkClass}>
              Home
            </Link>

            <NavLink to="/venues" className={navLinkClass}>
              Venues
            </NavLink>

            <NavLink to="/events" className={navLinkClass}>
              Events
            </NavLink>

            <Link to="/#about" className={sectionLinkClass("#about")}>
              About
            </Link>

            <Link to="/#contact" className={sectionLinkClass("#contact")}>
              Contact
            </Link>

            {["organizer", "admin"].includes(user?.role) && (
              <NavLink to="/organizer" className={navLinkClass}>
                Organizer
              </NavLink>
            )}

            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/tickets"
                  className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-bold text-white hover:bg-purple-800"
                >
                  My Tickets
                </Link>
                <span className="hidden text-sm font-semibold text-slate-600 sm:block">
                  {user.fullName}
                </span>
                {!DEMO_MODE && <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-semibold text-slate-600 hover:text-purple-700 sm:text-sm"
                >
                  Sign out
                </button>}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-bold text-slate-600 hover:text-purple-700"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-bold text-white hover:bg-purple-800"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/venues" element={<Venues />} />
        <Route path="/venues/:id" element={<VenueDetails />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/login" element={DEMO_MODE ? <Navigate to="/events" replace /> : <Login />} />
        <Route path="/register" element={DEMO_MODE ? <Navigate to="/events" replace /> : <Register />} />
        <Route
          path="/booking/:id"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/result"
          element={
            <ProtectedRoute>
              {DEMO_MODE ? <DemoPayment /> : <PaymentResult />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/:id"
          element={
            <ProtectedRoute>
              {DEMO_MODE ? <DemoPayment /> : <Payment />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ticket/:ticketReference"
          element={
            <ProtectedRoute>
              <TicketDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer"
          element={
            <ProtectedRoute roles={["organizer", "admin"]}>
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/check-in"
          element={
            <ProtectedRoute roles={["organizer", "admin"]}>
              <CheckIn />
            </ProtectedRoute>
          }
        />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
