import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { DEFAULT_EVENT_IMAGE } from "../data/events";
import useEvent from "../hooks/useEvent";
import API from "../services/api";
import { formatCurrency, formatDate } from "../utils/formatters";

function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { event, loading, error } = useEvent(id);
  const requestedQuantity = Number(searchParams.get("quantity"));
  const ticketQuantity =
    Number.isInteger(requestedQuantity) &&
    requestedQuantity > 0 &&
    requestedQuantity <= 10
      ? requestedQuantity
      : 1;
  const source = searchParams.get("source") === "qr" ? "qr" : "website";
  const checkoutStorageKey = `eventhive_checkout_${id}_${ticketQuantity}`;
  const [bookingId, setBookingId] = useState(() =>
    sessionStorage.getItem(checkoutStorageKey),
  );
  const [saving, setSaving] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [reservationCanBeCancelled, setReservationCanBeCancelled] =
    useState(false);

  const createHostedCheckout = async () => {
    setSaving(true);
    setCheckoutError("");
    setReservationCanBeCancelled(false);
    let activeBookingId = bookingId;
    try {
      if (!activeBookingId) {
        const bookingResponse = await API.post("/bookings", {
          eventId: Number(id),
          ticketQuantity,
          source,
          qrVisitReference: sessionStorage.getItem(
            `eventhive_qr_visit_${id}`,
          ),
        });
        activeBookingId = String(bookingResponse.data.booking.id);
        sessionStorage.setItem(checkoutStorageKey, activeBookingId);
        setBookingId(activeBookingId);
      }

      const paymentResponse = await API.post("/payments", {
        bookingId: Number(activeBookingId),
      });
      sessionStorage.removeItem(checkoutStorageKey);
      navigate(`/payment/result?booking=${encodeURIComponent(paymentResponse.data.bookingReference)}`);
    } catch (requestError) {
      setCheckoutError(
        requestError.response?.data?.message ||
          "Mollie checkout could not be opened. Please retry.",
      );
      // The API decides whether cancellation is safe. It rejects cancellation
      // when a provider payment is already active.
      setReservationCanBeCancelled(Boolean(activeBookingId));
    } finally {
      setSaving(false);
    }
  };

  const cancelReservation = async () => {
    if (!bookingId) return;
    setSaving(true);
    try {
      await API.put(`/bookings/${bookingId}/cancel`);
      sessionStorage.removeItem(checkoutStorageKey);
      setBookingId(null);
      setReservationCanBeCancelled(false);
      setCheckoutError("Your unpaid reservation was cancelled.");
    } catch (requestError) {
      setCheckoutError(
        requestError.response?.data?.message ||
          "The reservation could not be cancelled.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20 text-center text-slate-600">
        Preparing secure checkout…
      </main>
    );
  }

  if (!event || error) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
          <h1 className="text-3xl font-extrabold text-slate-950">
            Checkout unavailable
          </h1>
          <p role="alert" className="mt-3 text-slate-500">
            {error || "Choose an event before starting checkout."}
          </p>
          <Link
            to="/events"
            className="mt-7 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
          >
            Browse events
          </Link>
        </div>
      </main>
    );
  }

  const total = Number((event.ticketPrice * ticketQuantity).toFixed(2));

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl lg:col-span-2">
          <p className="inline-flex rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-800">
            Secure payment · Mollie hosted checkout link
          </p>
          <h1 className="mt-5 text-4xl font-extrabold text-slate-950">
            Your Paris plan is almost set
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
            Create your reservation, then scan its payment QR on another device
            or open the same Mollie checkout link here. Mollie shows the methods
            enabled for this merchant and payment.
          </p>

          {checkoutError && (
            <p
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 font-semibold text-red-800"
            >
              {checkoutError}
            </p>
          )}
          {reservationCanBeCancelled && bookingId && (
            <button
              type="button"
              onClick={cancelReservation}
              disabled={saving}
              className="mt-4 rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 disabled:opacity-50"
            >
              Cancel unpaid reservation
            </button>
          )}

          <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <img
                src={event.image || DEFAULT_EVENT_IMAGE}
                alt=""
                className="h-20 w-24 rounded-xl object-cover"
                onError={(imageEvent) => {
                  imageEvent.currentTarget.onerror = null;
                  imageEvent.currentTarget.src = DEFAULT_EVENT_IMAGE;
                }}
              />
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                  {formatDate(event.date)} · {event.time}
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-slate-950">
                  {event.title}
                </h2>
                <p className="mt-1 text-slate-600">
                  {event.venue} · {event.location}
                </p>
              </div>
            </div>
            <p className="shrink-0 rounded-xl bg-slate-50 px-4 py-3 font-bold text-slate-800">
              {ticketQuantity} {ticketQuantity === 1 ? "ticket" : "tickets"}
            </p>
          </div>

          <button
            type="button"
            onClick={createHostedCheckout}
            disabled={saving || event.availableTickets < ticketQuantity}
            className="mt-8 w-full rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-500 px-6 py-4 font-extrabold text-white shadow-md transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Preparing checkout link…"
              : `Create payment QR · ${formatCurrency(total)}`}
          </button>
          <p className="mt-3 text-center text-sm text-slate-500">
            This is a QR for the exact Mollie hosted checkout URL. Scanning it
            does not pay or issue a ticket; EventHive waits for verified payment
            status from Mollie.
          </p>
        </section>

        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
          <h2 className="text-2xl font-extrabold text-slate-950">
            Order summary
          </h2>
          <div className="mt-6 space-y-4">
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Ticket price</span>
              <span className="font-bold text-slate-800">
                {formatCurrency(event.ticketPrice)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Quantity</span>
              <span className="font-bold text-slate-800">{ticketQuantity}</span>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-200 pt-5">
              <span className="text-lg font-extrabold text-slate-950">Total</span>
              <span className="text-2xl font-extrabold text-purple-700">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
          <p className="mt-6 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-slate-700">
            Mollie securely processes the payment. EventHive does not receive or
            store card or Apple Pay credentials.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default Payment;
