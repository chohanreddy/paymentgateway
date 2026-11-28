import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import API from "../services/api";
import { formatCurrency } from "../utils/formatters";

function PaymentResult() {
  const [searchParams] = useSearchParams();
  const bookingReference = searchParams.get("booking");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!bookingReference) {
      return undefined;
    }

    let active = true;
    let timer;
    const loadStatus = async (currentAttempt) => {
      try {
        const response = await API.get(
          `/payments/status/${encodeURIComponent(bookingReference)}`,
        );
        if (!active) return;
        setBooking(response.data.booking);
        setError("");
        const status = response.data.booking.payments?.[0]?.status;
        const stillPending = response.data.booking.status === "pending" &&
          !["invalid", "failed", "cancelled", "expired"].includes(status) &&
          currentAttempt < 30;
        if (stillPending) {
          timer = window.setTimeout(
            () => loadStatus(currentAttempt + 1),
            2000,
          );
        } else if (response.data.booking.status === "pending" &&
          !["invalid", "failed", "cancelled", "expired"].includes(status)) {
          setTimedOut(true);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Payment status could not be checked.",
          );
        }
      }
    };

    void loadStatus(0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [bookingReference, refreshKey]);

  const payment = booking?.payments?.[0];
  const isPaid = booking?.status === "confirmed" && payment?.status === "paid";
  const isInvalid = payment?.status === "invalid";
  const isReversed = ["refunded", "partially_refunded", "charged_back"].includes(payment?.status);
  const isFailed = booking?.status === "cancelled" ||
    ["failed", "cancelled", "expired"].includes(payment?.status);
  const isPending = booking?.status === "pending" && !isFailed && !isInvalid;
  const checkoutUrl = isPending ? booking?.checkoutUrl : null;
  const displayError =
    !bookingReference ? "The booking reference is missing." : error;

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16">
      <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-purple-700">
          Mollie payment status
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-950">
          {isPaid
            ? "Payment confirmed"
            : isInvalid
              ? "Payment needs review"
              : isReversed
                ? "Payment reversed"
                : isFailed
              ? "Payment not completed"
              : "Confirming your payment"}
        </h1>
        <p className="mt-4 text-slate-600">
          {isPaid
            ? "Mollie confirmed your payment. Your individual digital tickets are ready."
            : isInvalid
              ? "The provider details did not match this booking. No ticket can be used; please contact support if you were charged."
              : isReversed
                ? "This payment was reversed. Its entry tickets are no longer valid."
                : isFailed
                  ? `Mollie reports ${payment?.status || "cancelled"}. No admission ticket was issued.`
                  : "We are waiting for Mollie’s verified payment notification. Scanning the payment QR or returning here does not confirm payment."}
        </p>

        {displayError && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">
            {displayError}
          </p>
        )}

        {booking && (
          <div className="mt-7 rounded-2xl bg-[#f7f5ef] p-5">
            <p className="font-bold text-slate-900">
              {booking.event?.eventTitle}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Booking {booking.bookingReference}
            </p>
            <p className="mt-2 font-bold text-slate-800">
              {formatCurrency(Number(booking.totalAmount))}
              {payment?.status ? ` · ${payment.status}` : ""}
            </p>
          </div>
        )}

        {isPaid && booking.tickets?.length > 0 && (
          <div className="mt-6 space-y-3">
            {booking.tickets.map((ticket) => (
              <Link
                key={ticket.ticketReference}
                to={`/ticket/${ticket.ticketReference}`}
                className="block rounded-xl border border-slate-200 px-5 py-4 font-bold text-purple-700 hover:bg-purple-50"
              >
                Open ticket {ticket.ticketReference}
              </Link>
            ))}
          </div>
        )}

        {checkoutUrl && (
          <div className="mt-7 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
            <h2 className="text-xl font-extrabold text-slate-950">Payment QR · opens Mollie checkout</h2>
            <p className="mt-2 text-sm text-slate-700">
              Scan with another device to choose a payment method on Mollie. This
              is a QR for the exact hosted checkout link, not a native QR payment
              method or a ticket-entry code.
            </p>
            <div className="mt-5 inline-block rounded-xl bg-white p-4" aria-label="Mollie checkout link QR code">
              <QRCodeSVG value={checkoutUrl} size={200} level="Q" />
            </div>
            <p className="mt-3 text-xs text-slate-600">Never present this QR at the venue.</p>
            <a href={checkoutUrl} target="_blank" rel="noopener noreferrer"
              className="mt-5 block w-fit rounded-xl bg-purple-700 px-5 py-3 font-bold text-white">
              Open Mollie checkout on this device
            </a>
          </div>
        )}

        {isPending && !timedOut && (
          <p className="mt-5 text-sm text-slate-500" role="status">
            Checking for a verified update…
          </p>
        )}
        {isPending && timedOut && (
          <button
            type="button"
            onClick={() => {
              setTimedOut(false);
              setRefreshKey((value) => value + 1);
            }}
            className="mt-6 rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700"
          >
            Check status again
          </button>
        )}

        <Link
          to={isPaid ? "/tickets" : "/events"}
          className="mt-7 inline-flex rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
        >
          {isPaid ? "My tickets" : "Back to events"}
        </Link>
      </section>
    </main>
  );
}

export default PaymentResult;
