import { events } from '../data/events';

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
export const demoUser = { id: 1, fullName: 'Demo Attendee', email: 'demo@example.invalid', role: 'user' };
const key = 'eventhive_demo_bookings_v1';
export function readDemoBookings() {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
export function createDemoBooking(eventId, quantity) {
  const event = events.find(item => item.id === Number(eventId));
  if (!event || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw new Error('Choose 1–10 tickets.');
  const booking = { id: crypto.randomUUID(), eventId: event.id, quantity, total: (quantity * 0.1).toFixed(2), status: 'pending', tickets: [] };
  localStorage.setItem(key, JSON.stringify([...readDemoBookings(), booking]));
  return booking;
}
export function simulateDemoPayment(id, status) {
  if (!['paid', 'failed', 'cancelled'].includes(status)) throw new Error('Invalid demo outcome');
  const bookings = readDemoBookings();
  const booking = bookings.find(item => item.id === id);
  if (!booking) throw new Error('Demo booking not found');
  if (booking.status !== 'pending') return booking;
  booking.status = status;
  if (status === 'paid') booking.tickets = Array.from({ length: booking.quantity }, () => ({ ticketReference: 'DEMO-' + crypto.randomUUID(), qrToken: 'EVENTHIVE-DEMO-NOT-VALID:' + crypto.randomUUID(), status: 'issued', category: 'Demo — not valid for admission' }));
  localStorage.setItem(key, JSON.stringify(bookings));
  return booking;
}
function eventRecord(event) {
  return { ...event, eventTitle: event.title, eventDate: event.date, eventTime: event.time, status: 'approved', venue: { venueName: event.venue, location: event.location } };
}
function demoTickets() {
  return readDemoBookings().flatMap(booking => booking.tickets.map(ticket => ({ ...ticket, user: demoUser, event: eventRecord(events.find(event => event.id === booking.eventId)), booking: { bookingReference: booking.id, ticketQuantity: booking.quantity, payments: [{ status: 'paid', amount: booking.total }] } })));
}
// An explicit demo adapter never falls through to the real payment/backend API.
export async function demoAdapter(config) {
  let data;
  const url = config.url;
  if (url === '/events') data = { events: events.map(eventRecord) };
  else if (/^\/events\/\d+$/.test(url)) data = { event: eventRecord(events.find(event => event.id === Number(url.split('/').pop()))) };
  else if (url.endsWith('/qr-visit')) data = { visitReference: 'demo-visit' };
  else if (url === '/tickets/my-tickets') data = { tickets: demoTickets() };
  else if (url.startsWith('/tickets/')) data = { ticket: demoTickets().find(ticket => ticket.ticketReference === decodeURIComponent(url.split('/').pop())) };
  else throw new Error('This feature is unavailable in demo mode.');
  return { data, status: 200, statusText: 'OK', headers: {}, config };
}
