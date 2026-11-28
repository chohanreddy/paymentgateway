import { useEffect, useRef, useState } from "react";
import API from "../services/api";

function CheckIn() {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const scanHandledRef = useRef(false);
  const [identifier, setIdentifier] = useState("");
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(
    () => () => {
      controlsRef.current?.stop();
    },
    [],
  );

  const validateTicket = async (value) => {
    setSubmitting(true);
    setError("");
    setResult(null);
    try {
      const response = await API.post("/tickets/check-in", {
        identifier: value,
      });
      setResult(response.data);
      setIdentifier("");
    } catch (requestError) {
      setResult(requestError.response?.data || null);
      setError(
        requestError.response?.data?.message ||
          "Ticket validation could not be completed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startScanner = async () => {
    setError("");
    setResult(null);
    setScanning(true);
    scanHandledRef.current = false;
    try {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");
      const reader = new BrowserMultiFormatReader();
      const controls = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (scanResult) => {
          if (!scanResult || scanHandledRef.current) return;
          scanHandledRef.current = true;
          controlsRef.current?.stop();
          setScanning(false);
          const value = scanResult.getText();
          setIdentifier(value);
          void validateTicket(value);
        },
      );
      controlsRef.current = controls;
      if (scanHandledRef.current) controls.stop();
    } catch (cameraError) {
      setScanning(false);
      setError(
        cameraError.message ||
          "Camera access is unavailable. Use the manual ticket reference field.",
      );
    }
  };

  const stopScanner = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
  };

  const resultTone =
    result?.result === "valid"
      ? "border-green-300 bg-green-50 text-green-900"
      : result?.result === "duplicate"
        ? "border-amber-300 bg-amber-50 text-amber-900"
        : "border-red-300 bg-red-50 text-red-900";

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-purple-700">
          Event staff
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-950">
          Ticket check-in
        </h1>
        <p className="mt-3 text-slate-600">
          Scan each attendee’s individual ticket QR code. Event booking QR
          codes are not admission tickets.
        </p>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap gap-3">
            {!scanning ? (
              <button
                type="button"
                onClick={startScanner}
                className="rounded-xl bg-purple-700 px-5 py-3 font-bold text-white"
              >
                Start camera scanner
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700"
              >
                Stop scanner
              </button>
            )}
          </div>
          <video
            ref={videoRef}
            className={`mt-5 aspect-video w-full rounded-2xl bg-slate-950 object-cover ${scanning ? "" : "hidden"}`}
            muted
            playsInline
          />

          <form
            className="mt-7"
            onSubmit={(event) => {
              event.preventDefault();
              void validateTicket(identifier.trim());
            }}
          >
            <label
              htmlFor="ticket-identifier"
              className="block font-bold text-slate-700"
            >
              Or enter a ticket QR code / reference
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="ticket-identifier"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={!identifier.trim() || submitting}
                className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white disabled:opacity-50"
              >
                {submitting ? "Checking…" : "Validate"}
              </button>
            </div>
          </form>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">
              {error}
            </p>
          )}
          {result && (
            <div
              role="status"
              className={`mt-5 rounded-xl border p-5 ${resultTone}`}
            >
              <p className="text-lg font-extrabold">{result.message}</p>
              {result.ticket && (
                <p className="mt-1">{result.ticket.eventTitle}</p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default CheckIn;
