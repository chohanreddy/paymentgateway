import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { DEFAULT_EVENT_IMAGE } from "../data/events";
import useAuth from "../hooks/useAuth";
import useEvent from "../hooks/useEvent";
import { formatCurrency, formatDate } from "../utils/formatters";

function Booking() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { event, loading, error } = useEvent(id);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const subtotal = event ? event.ticketPrice * ticketQuantity : 0;
  const source = searchParams.get("source") === "qr" ? "qr" : "website";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20 text-center text-slate-600">
        Loading your booking…
      </main>
    );
  }

  if (!event || error) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
          <h1 className="text-3xl font-extrabold text-slate-950">
            Event unavailable
          </h1>
          <p role="alert" className="mt-3 text-slate-500">
            {error || "Choose a published event to start a booking."}
          </p>
          <Link
            to="/events"
            className="mt-7 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
          >
            Browse Paris events
          </Link>
        </div>
      </main>
    );
  }

  const canAddTicket = ticketQuantity < Math.min(event.availableTickets, 10);

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to={`/events/${id}${source === "qr" ? "?source=qr" : ""}`}
          className="mb-8 inline-flex items-center font-bold text-purple-700"
        >
          ← Back to Event Details
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:col-span-2">
            <img
              src={event.image || DEFAULT_EVENT_IMAGE}
              alt={event.title}
              className="h-72 w-full object-cover"
              onError={(imageEvent) => {
                imageEvent.currentTarget.onerror = null;
                imageEvent.currentTarget.src = DEFAULT_EVENT_IMAGE;
              }}
            />
            <div className="p-8">
              <div className="mb-4 flex flex-wrap gap-3">
                <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-bold text-purple-700">
                  {event.category}
                </span>
                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                  {event.availableTickets} Tickets Available
                </span>
              </div>
              <h1 className="text-4xl font-extrabold text-slate-950">
                {event.title}
              </h1>
              <p className="mt-3 text-slate-500">
                Select your ticket quantity. Availability and the final amount
                are confirmed by the server before payment.
              </p>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {[
                  ["Date", formatDate(event.date)],
                  ["Time", event.time],
                  ["Venue", event.venue],
                  ["Location", event.location],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-slate-50 p-5">
                    <p className="text-sm font-bold text-slate-400">{label}</p>
                    <p className="font-extrabold text-slate-800">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-3xl border border-purple-100 bg-purple-50 p-6">
                <h2 className="mb-4 text-2xl font-extrabold text-slate-950">
                  Select Tickets
                </h2>
                <div className="flex items-center justify-between gap-5">
                  <div>
                    <p className="font-bold text-slate-800">Standard Ticket</p>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(event.ticketPrice)} per ticket
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setTicketQuantity((quantity) =>
                          Math.max(1, quantity - 1),
                        )
                      }
                      disabled={ticketQuantity <= 1}
                      aria-label="Remove one ticket"
                      className="h-10 w-10 rounded-xl border border-slate-300 bg-white text-xl font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xl font-extrabold text-slate-950">
                      {ticketQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTicketQuantity((quantity) => quantity + 1)
                      }
                      disabled={!canAddTicket}
                      aria-label="Add one ticket"
                      className="h-10 w-10 rounded-xl bg-purple-700 text-xl font-bold text-white disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
                {event.availableTickets === 0 && (
                  <p role="alert" className="mt-4 font-semibold text-red-700">
                    This event is sold out.
                  </p>
                )}
              </div>

              <div className="mt-8 rounded-3xl border border-slate-200 p-6">
                <h2 className="mb-4 text-2xl font-extrabold text-slate-950">
                  Ticket holder
                </h2>
                <div className="grid gap-4 rounded-2xl bg-[#f7f5ef] p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Name</p>
                    <p className="font-bold text-slate-900">{user.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Email</p>
                    <p className="font-bold text-slate-900">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside className="sticky top-24 h-fit rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
            <h2 className="mb-6 text-2xl font-extrabold text-slate-950">
              Booking Summary
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Event</span>
                <span className="text-right font-bold text-slate-800">
                  {event.title}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ticket Price</span>
                <span className="font-bold text-slate-800">
                  {formatCurrency(event.ticketPrice)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Quantity</span>
                <span className="font-bold text-slate-800">{ticketQuantity}</span>
              </div>
              <div className="border-t border-slate-200 pt-5">
                <div className="flex justify-between">
                  <span className="text-lg font-extrabold text-slate-950">
                    Total
                  </span>
                  <span className="text-2xl font-extrabold text-purple-700">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to={`/payment/${id}?quantity=${ticketQuantity}&source=${source}`}
              aria-disabled={event.availableTickets === 0}
              className={`mt-7 block w-full rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-500 py-4 text-center font-extrabold text-white shadow-md hover:opacity-95 ${
                event.availableTickets === 0 ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Continue to Payment
            </Link>
            <p className="mt-4 text-center text-xs text-slate-400">
              Secure checkout hosted by Mollie. Apple Pay appears when it is
              supported and enabled for your device and account.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Booking;
