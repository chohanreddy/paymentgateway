import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTickets } from "../services/ticketService";
import { formatDate } from "../utils/formatters";
import { DEMO_MODE } from '../services/demo';

function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTickets()
      .then(setTickets)
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
            "Your tickets could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-700">
          Your Paris plans
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-950">
          My tickets
        </h1>
        <p className="mt-3 text-slate-600">
          {DEMO_MODE ? 'Demo tickets appear after a simulated payment. They are not valid for admission.' : 'Tickets appear here after Mollie verifies the payment.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
          >
            {error}
          </div>
        )}
        {loading && (
          <p className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 text-slate-600">
            Loading your tickets…
          </p>
        )}
        {!loading && !error && tickets.length === 0 && (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-slate-950">No tickets yet</h2>
            <p className="mt-2 text-slate-500">
              Find a Paris event and complete its secure checkout.
            </p>
            <Link
              to="/events"
              className="mt-6 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
            >
              Explore events
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {tickets.map((ticket) => (
            <article
              key={ticket.ticketReference}
              className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-bold text-indigo-700">
                  {ticket.ticketReference}
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-slate-950">
                  {ticket.event?.eventTitle}
                </h2>
                <p className="mt-1 text-slate-500">
                  {formatDate(ticket.event?.eventDate)} ·{" "}
                  {ticket.event?.eventTime?.slice(0, 5)} · {ticket.category}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {ticket.status === "checked_in"
                    ? "Already checked in"
                    : ticket.status}
                </p>
              </div>
              <Link
                to={`/ticket/${ticket.ticketReference}`}
                className="shrink-0 rounded-xl bg-purple-700 px-5 py-3 text-center font-bold text-white hover:bg-purple-800"
              >
                View ticket
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default MyTickets;
