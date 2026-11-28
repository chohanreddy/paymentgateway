import API from "./api";

export async function getTickets() {
  const response = await API.get("/tickets/my-tickets");
  return response.data.tickets;
}

export async function getTicket(ticketReference) {
  const response = await API.get(
    `/tickets/${encodeURIComponent(ticketReference)}`,
  );
  return response.data.ticket;
}
