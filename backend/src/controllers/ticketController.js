const { Op } = require("sequelize");
const { Ticket, Booking, Event, Venue, Payment, User } = require("../models");

const ticketIncludes = [
  {
    model: Event,
    as: "event",
    include: [{ model: Venue, as: "venue" }]
  },
  {
    model: Booking,
    as: "booking",
    include: [
      {
        model: Payment,
        as: "payments",
        attributes: ["amount", "currency", "method", "status", "paidAt"]
      }
    ]
  },
  {
    model: User,
    as: "user",
    attributes: ["id", "fullName", "email"]
  }
];

const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { userId: req.user.id },
      attributes: { exclude: ["qrToken"] },
      include: ticketIncludes,
      order: [["createdAt", "DESC"]]
    });
    return res.json({ success: true, tickets });
  } catch (error) {
    console.error("Loading tickets failed:", error);
    return res.status(500).json({
      success: false,
      message: "Tickets could not be loaded."
    });
  }
};

const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      where: { ticketReference: req.params.ticketReference },
      include: ticketIncludes
    });
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found."
      });
    }
    if (ticket.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot view this ticket."
      });
    }
    return res.json({ success: true, ticket });
  } catch (error) {
    console.error("Loading ticket failed:", error);
    return res.status(500).json({
      success: false,
      message: "Ticket could not be loaded."
    });
  }
};

const checkInTicket = async (req, res) => {
  const identifier = typeof req.body.identifier === "string" ? req.body.identifier.trim() : "";
  if (!identifier || identifier.length > 64) {
    return res.status(400).json({ success: false, result: "invalid", message: "Enter a ticket-entry QR code or reference." });
  }
  try {
    const indexed = await Ticket.findOne({ where: { [Op.or]: [{ qrToken: identifier }, { ticketReference: identifier }] } });
    if (!indexed) return res.status(404).json({ success: false, result: "invalid", message: "Invalid ticket. Entry denied." });
    const outcome = await Booking.sequelize.transaction(async (transaction) => {
      // The webhook also locks booking first. Refunds cannot race an entry scan.
      const booking = await Booking.findByPk(indexed.bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      const ticket = await Ticket.findByPk(indexed.id, { transaction, lock: transaction.LOCK.UPDATE });
      const event = await Event.findByPk(ticket.eventId, { transaction });
      const payment = await Payment.findOne({ where: { bookingId: booking.id }, transaction });
      if (req.user.role !== "admin" && event.organizerId !== req.user.id) {
        return { code: 403, result: "invalid", message: "You are not authorised to check in this event." };
      }
      if (ticket.status === "checked_in") return { code: 409, result: "duplicate", message: "Ticket already used." };
      if (ticket.status !== "issued" || booking.status !== "confirmed" || payment?.status !== "paid") {
        return { code: 409, result: "invalid", message: "Ticket is not valid for entry." };
      }
      ticket.status = "checked_in";
      ticket.checkedInAt = new Date();
      await ticket.save({ transaction });
      return { code: 200, result: "valid", message: "Valid ticket. Entry permitted.",
        ticket: { ticketReference: ticket.ticketReference, eventTitle: event.eventTitle, checkedInAt: ticket.checkedInAt.toISOString() } };
    });
    return res.status(outcome.code).json({ success: outcome.code === 200, ...outcome });
  } catch (error) {
    console.error("Ticket check-in failed:", error);
    return res.status(500).json({ success: false, result: "invalid", message: "Ticket could not be validated." });
  }
};

module.exports = {
  getMyTickets,
  getTicket,
  checkInTicket
};
