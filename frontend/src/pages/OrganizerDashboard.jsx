import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { formatCurrency } from "../utils/formatters";

const summaryLabels = [
  ["revenue", "Ticket revenue"],
  ["successfulPayments", "Successful payments"],
  ["pendingPayments", "Pending payments"],
  ["failedPayments", "Failed payments"],
  ["refundedPayments", "Refunded payments"],
  ["qrConversionRate", "QR conversion"],
];

function OrganizerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/events/organizer/dashboard")
      .then((response) => setDashboard(response.data))
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
            "Organizer analytics could not be loaded.",
        );
      });
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-purple-700">
          Organizer workspace
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-950">
          QR Code & Payments
        </h1>
        {error && (
          <p role="alert" className="mt-6 rounded-2xl bg-red-50 p-5 text-red-800">
            {error}
          </p>
        )}
        {!dashboard && !error && (
          <p className="mt-8 text-slate-600">Loading your event analytics…</p>
        )}
        {dashboard && (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {summaryLabels.map(([key, label]) => {
                const value = dashboard.totals[key];
                const formatted =
                  key === "revenue"
                    ? formatCurrency(value)
                    : key === "qrConversionRate"
                      ? `${value}%`
                      : value;
                return (
                  <article
                    key={key}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <p className="text-sm font-semibold text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-950">
                      {formatted}
                    </p>
                  </article>
                );
              })}
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-extrabold text-slate-950">
                Your events
              </h2>
              {dashboard.events.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-white p-6 text-slate-600">
                  No events are assigned to your organizer account yet.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Event</th>
                        <th className="px-5 py-4">Revenue</th>
                        <th className="px-5 py-4">QR visits</th>
                        <th className="px-5 py-4">QR bookings</th>
                        <th className="px-5 py-4">Conversion</th>
                        <th className="px-5 py-4">Manage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.events.map((event) => (
                        <tr key={event.id} className="border-t border-slate-100">
                          <td className="px-5 py-4 font-bold text-slate-900">
                            {event.eventTitle}
                          </td>
                          <td className="px-5 py-4">
                            {formatCurrency(event.revenue)}
                          </td>
                          <td className="px-5 py-4">{event.qrVisits}</td>
                          <td className="px-5 py-4">{event.qrBookings}</td>
                          <td className="px-5 py-4">
                            {event.qrConversionRate}%
                          </td>
                          <td className="px-5 py-4">
                            <Link
                              to={`/events/${event.id}`}
                              className="font-bold text-purple-700"
                            >
                              QR & details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <Link
              to="/check-in"
              className="mt-8 inline-flex rounded-xl bg-purple-700 px-5 py-3 font-bold text-white"
            >
              Open ticket scanner
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default OrganizerDashboard;
