import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { createDemoBooking, readDemoBookings, simulateDemoPayment } from '../services/demo';
import { formatCurrency } from '../utils/formatters';

export default function DemoPayment() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const booking = readDemoBookings().find(item => item.id === params.get('booking'));
  const perform = action => { try { action(); setRevision(revision + 1); } catch (err) { setError(err.message); } };
  return <main className="min-h-screen bg-[#f7f5ef] p-8"><section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow">
    <h1 className="text-3xl font-bold">Demo checkout — no real payment</h1>
    <p className="my-4">No MySQL or Mollie connection. All results below are simulated and stored only in this browser. Demo tickets cannot be used for admission.</p>
    {error && <p role="alert">{error}</p>}
    {!booking && id && <button className="rounded-xl bg-purple-700 p-4 text-white" onClick={() => perform(() => {
      const created = createDemoBooking(id, Number(params.get('quantity') || 1));
      navigate('/payment/result?booking=' + created.id);
    })}>Create demo reservation</button>}
    {!booking && !id && <p>No demo booking found in this browser.</p>}
    {booking && <>
      <p className="my-4 font-bold">{formatCurrency(Number(booking.total))} · Simulated status: {booking.status}</p>
      {booking.status === 'pending' && <>
        <h2 className="font-bold">Demo payment QR — simulation only</h2>
        <div className="my-4"><QRCodeSVG value={'EVENTHIVE-DEMO-PAYMENT:' + booking.id} size={200} marginSize={4} /></div>
        <p>This QR is a demo marker, not a payment URL. Use the buttons below as a simulated scanner/payment provider.</p>
        <div className="my-6 flex flex-wrap gap-3">{['paid', 'failed', 'cancelled'].map(status => <button className="rounded-xl bg-purple-700 p-3 text-white" key={status} onClick={() => perform(() => simulateDemoPayment(booking.id, status))}>Simulate {status}</button>)}</div>
      </>}
      {booking.tickets.map(ticket => <Link className="my-3 block text-purple-700 underline" key={ticket.ticketReference} to={'/ticket/' + ticket.ticketReference}>View demo ticket — not valid for entry</Link>)}
    </>}
    <Link className="mt-6 block underline" to="/events">Back to events</Link>
  </section></main>;
}
