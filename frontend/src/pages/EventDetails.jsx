import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { DEFAULT_EVENT_IMAGE } from "../data/events";
import useAuth from "../hooks/useAuth";
import EventQrPanel from "../components/EventQrPanel";
import useEvent from "../hooks/useEvent";
import API from "../services/api";
import { formatCurrency, formatDate } from "../utils/formatters";

function EventDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { event, loading, error } = useEvent(id);
  const [qrVisitError, setQrVisitError] = useState("");
  const isQrVisit = searchParams.get("source") === "qr";

  useEffect(() => {
    if (!isQrVisit || !event) return;
    API.post(`/events/${event.id}/qr-visit`)
      .then((response) => {
        sessionStorage.setItem(
          `eventhive_qr_visit_${event.id}`,
          response.data.visitReference,
        );
      })
      .catch((requestError) => {
        setQrVisitError(
          requestError.response?.data?.message ||
            "This visit could not be included in QR analytics.",
        );
      });
  }, [event, isQrVisit]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20 text-center text-slate-600">
        Loading event…
      </main>
    );
  }

  if (!event || error) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
          <h1 className="text-4xl font-extrabold text-slate-950">
            Event not found
          </h1>
          <p role="alert" className="mt-3 text-slate-500">
            {error || "The event may have been removed or is not published."}
          </p>
          <Link
            to="/events"
            className="mt-7 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
          >
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const bookingQuery = isQrVisit ? "?source=qr" : "";
  const canManageQr =
    user?.role === "admin" || event.organizerId === user?.id;

  return (
    <main className="min-h-screen bg-[#f7f5ef]">
      <section className="relative overflow-hidden px-6 py-16 lg:px-12">
        <div className="absolute -top-28 left-0 h-96 w-96 rounded-full bg-purple-200 opacity-50 blur-3xl" />
        <div className="absolute right-0 top-52 h-80 w-80 rounded-full bg-cyan-200 opacity-50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            to="/events"
            className="mb-8 inline-flex items-center font-bold text-purple-700"
          >
            Back to Events
          </Link>

          <div className="grid items-start gap-10 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
              <img
                src={event.image || DEFAULT_EVENT_IMAGE}
                alt={event.title}
                className="h-[430px] w-full object-cover"
                onError={(imageEvent) => {
                  imageEvent.currentTarget.onerror = null;
                  imageEvent.currentTarget.src = DEFAULT_EVENT_IMAGE;
                }}
              />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
              <div className="mb-5 flex flex-wrap gap-3">
                <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-bold text-purple-700">
                  {event.category}
                </span>
                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                  {event.status}
                </span>
              </div>

              <h1 className="text-4xl font-extrabold leading-tight text-slate-950 md:text-5xl">
                {event.title}
              </h1>
              <p className="mt-5 leading-relaxed text-slate-600">
                {event.details}
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Date</p>
                  <p className="font-extrabold text-slate-800">
                    {formatDate(event.date)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Time</p>
                  <p className="font-extrabold text-slate-800">{event.time}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Venue</p>
                  <p className="font-extrabold text-slate-800">{event.venue}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Location</p>
                  <p className="font-extrabold text-slate-800">
                    {event.location}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between rounded-2xl bg-purple-50 p-5">
                <div>
                  <p className="text-sm font-bold text-slate-500">
                    Ticket Price
                  </p>
                  <p className="text-3xl font-extrabold text-purple-700">
                    {formatCurrency(event.ticketPrice)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-500">
                    Available Tickets
                  </p>
                  <p className="text-2xl font-extrabold text-slate-950">
                    {event.availableTickets}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to={`/booking/${event.id}${bookingQuery}`}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-500 py-4 text-center font-extrabold text-white shadow-md hover:opacity-95"
                >
                  Book Tickets
                </Link>
                <Link
                  to="/events"
                  className="flex-1 rounded-2xl border border-slate-300 bg-white py-4 text-center font-extrabold text-purple-700 hover:bg-purple-50"
                >
                  More Paris events
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-7 lg:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-2">
              <h2 className="mb-4 text-2xl font-extrabold text-slate-950">
                About This Event
              </h2>
              <p className="leading-relaxed text-slate-600">
                {event.description}
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Organizer</p>
                  <p className="font-bold text-slate-800">{event.organizer}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">
                    Total Tickets
                  </p>
                  <p className="font-bold text-slate-800">
                    {event.totalTickets}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-400">Event ID</p>
                  <p className="font-bold text-slate-800">#{event.id}</p>
                </div>
              </div>
              {qrVisitError && (
                <p role="status" className="mt-5 text-sm text-amber-800">
                  {qrVisitError}
                </p>
              )}
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 className="mb-4 text-2xl font-extrabold text-slate-950">
                Why Attend?
              </h2>
              <ul className="space-y-4 text-slate-600">
                <li>Learn from experienced organisers and speakers</li>
                <li>Meet people with similar interests</li>
                <li>Build your professional network</li>
                <li>Explore practical ideas and opportunities</li>
              </ul>
            </div>
          </div>
          {canManageQr && (
            <div className="mt-8">
              <EventQrPanel eventId={event.id} eventTitle={event.title} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default EventDetails;
