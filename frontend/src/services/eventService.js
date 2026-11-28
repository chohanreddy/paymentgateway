import API from "./api";

export function normalizeEvent(event) {
  const venue = event.venue;
  return {
    ...event,
    title: event.eventTitle,
    date: event.eventDate,
    time: event.eventTime?.slice(0, 5) || "",
    ticketPrice: Number(event.ticketPrice),
    price: Number(event.ticketPrice),
    venue: venue?.venueName || "Paris",
    location: venue?.location || "Paris, France",
    organizer: event.organizer?.fullName || "Paris event organiser",
    status: event.status === "approved" ? "Approved" : event.status,
    details: event.description || "",
  };
}

export async function getEvents() {
  const response = await API.get("/events");
  return response.data.events.map(normalizeEvent);
}

export async function getEvent(eventId) {
  const response = await API.get(`/events/${eventId}`);
  return normalizeEvent(response.data.event);
}
