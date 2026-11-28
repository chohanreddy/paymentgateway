import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getTicket } from "../services/ticketService";
import { formatCurrency, formatDate } from "../utils/formatters";
import { DEMO_MODE } from '../services/demo';

function TicketDetails() {
  const { ticketReference } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTicket(ticketReference)
      .then(setTicket)
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
            "This ticket could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
  }, [ticketReference]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20 text-center text-slate-500">
        Loading your ticket…
      </main>
    );
  }

  if (error || !ticket) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-extrabold text-slate-950">
            Ticket unavailable
          </h1>
          <p role="alert" className="mt-3 text-slate-600">
            {error || "This ticket could not be found."}
          </p>
          <Link
            to="/tickets"
            className="mt-7 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
          >
            Go to my tickets
          </Link>
        </div>
      </main>
    );
  }

  const event = ticket.event;
  const payment = ticket.booking?.payments?.find(
    (item) => item.status === "paid",
  );

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16 lg:px-12">
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between gap-4">
        <Link to="/tickets" className="font-bold text-purple-700">
          ← My tickets
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-purple-700 px-5 py-3 font-bold text-white hover:bg-purple-800"
        >
          Print / Save as PDF
        </button>
      </div>

      <article className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl">
        {DEMO_MODE && <p className="bg-amber-200 p-6 text-center text-xl font-bold">DEMO TICKET — SIMULATED PAYMENT — NOT VALID FOR ENTRY</p>}
        <header className="bg-[#101827] px-8 py-8 text-white sm:px-12">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-200">
                EventHive Paris · Digital ticket
              </p>
              <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                {event?.eventTitle}
              </h1>
              <p className="mt-3 text-slate-300">
                {formatDate(event?.eventDate)} · {event?.eventTime?.slice(0, 5)}{" "}
                · Paris
              </p>
            </div>
            <div className="rounded-xl border border-white/20 px-4 py-2 text-sm font-bold">
              {ticket.ticketReference}
            </div>
          </div>
        </header>

        <div className="grid gap-8 p-8 sm:grid-cols-[1fr_auto] sm:p-12">
          <div className="space-y-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Attendee
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {ticket.user?.fullName}
              </p>
              <p className="text-slate-600">{ticket.user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Venue
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {event?.venue?.venueName || "Paris"}
              </p>
              <p className="text-slate-600">{event?.venue?.location}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#f7f5ef] p-4">
                <p className="text-sm text-slate-500">Ticket</p>
                <p className="mt-1 font-extrabold text-slate-900">
                  {ticket.category}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f7f5ef] p-4">
                <p className="text-sm text-slate-500">Paid per ticket</p>
                <p className="mt-1 font-extrabold text-slate-900">
                  {payment
                    ? formatCurrency(
                        Number(payment.amount) /
                          (ticket.booking?.ticketQuantity || 1),
                      )
                    : "Payment confirmed"}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-5 text-sm text-slate-500">
              <p>Booking reference: {ticket.booking?.bookingReference}</p>
              <p className="mt-1">Ticket status: {ticket.status}</p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 self-start rounded-2xl border border-slate-200 p-5">
            <QRCodeSVG value={ticket.qrToken} size={180} level="Q" />
            <p className="text-center text-xs font-bold tracking-widest text-slate-500">
              {DEMO_MODE ? 'DEMO QR — NO ADMISSION' : 'SCAN FOR ENTRY'}
            </p>
          </div>
        </div>
      </article>
    </main>
  );
}

export default TicketDetails;
