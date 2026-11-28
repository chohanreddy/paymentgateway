import { useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";

function EventQrPanel({ eventId, eventTitle }) {
  const qrUrl = new URL(`/events/${eventId}`, window.location.origin);
  qrUrl.searchParams.set("source", "qr");
  const qrContainerRef = useRef(null);
  const [message, setMessage] = useState("");

  const downloadPng = () => {
    const canvas = qrContainerRef.current?.querySelector("canvas");
    if (!canvas) {
      setMessage("The event QR code is not ready to download.");
      return;
    }

    const link = document.createElement("a");
    link.download = `eventhive-event-${eventId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = () => {
    const svg = qrContainerRef.current?.querySelector("svg");
    if (!svg) {
      setMessage("The event QR code is not ready to download.");
      return;
    }

    const source = new XMLSerializer().serializeToString(svg);
    const file = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.download = `eventhive-event-${eventId}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl.href);
      setMessage("Booking link copied.");
    } catch {
      setMessage("Copy is unavailable in this browser. Select the link to copy it.");
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-purple-700">
          QR Code & Payments
        </p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-950">
          Share {eventTitle}
        </h2>
        <p className="mt-2 text-slate-600">
          This code opens the event booking page. It does not contain payment
          credentials or ticket-entry codes.
        </p>
      </div>
      <div
        ref={qrContainerRef}
        className="relative mx-auto mt-6 flex w-fit items-center justify-center rounded-2xl border border-slate-200 bg-white p-4"
      >
        <QRCodeSVG value={qrUrl.href} size={192} level="Q" />
        <QRCodeCanvas
          value={qrUrl.href}
          size={192}
          level="Q"
          className="absolute left-0 top-0 opacity-0"
          aria-hidden="true"
        />
      </div>
      <label className="mt-5 block text-sm font-bold text-slate-600" htmlFor="event-booking-url">
        Public booking URL
      </label>
      <input
        id="event-booking-url"
        readOnly
        value={qrUrl.href}
        onFocus={(inputEvent) => inputEvent.currentTarget.select()}
        className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={downloadPng}
          className="rounded-xl bg-purple-700 px-4 py-3 font-bold text-white"
        >
          Download PNG
        </button>
        <button
          type="button"
          onClick={downloadSvg}
          className="rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700"
        >
          Download SVG
        </button>
        <button
          type="button"
          onClick={copyUrl}
          className="rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700"
        >
          Copy link
        </button>
      </div>
      {message && (
        <p role="status" className="mt-3 text-sm text-slate-600">
          {message}
        </p>
      )}
    </section>
  );
}

export default EventQrPanel;
