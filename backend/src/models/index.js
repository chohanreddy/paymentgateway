const sequelize = require("../config/database");

const User = require("./User");
const Venue = require("./Venue");
const Event = require("./Event");
const Booking = require("./Booking");
const Payment = require("./Payment");
const Ticket = require("./Ticket");
const PaymentEvent = require("./PaymentEvent");
const EventQrVisit = require("./EventQrVisit");
const Review = require("./Review");

// User → Venue
User.hasMany(Venue, {
  foreignKey: "ownerId",
  as: "ownedVenues"
});

Venue.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner"
});

// User → Event
User.hasMany(Event, {
  foreignKey: "organizerId",
  as: "organizedEvents"
});

Event.belongsTo(User, {
  foreignKey: "organizerId",
  as: "organizer"
});

// Venue → Event
Venue.hasMany(Event, {
  foreignKey: "venueId",
  as: "events"
});

Event.belongsTo(Venue, {
  foreignKey: "venueId",
  as: "venue"
});

// User → Booking
User.hasMany(Booking, {
  foreignKey: "userId",
  as: "bookings"
});

Booking.belongsTo(User, {
  foreignKey: "userId",
  as: "user"
});

// Event → Booking
Event.hasMany(Booking, {
  foreignKey: "eventId",
  as: "bookings"
});

Booking.belongsTo(Event, {
  foreignKey: "eventId",
  as: "event"
});

// Booking → Payment
Booking.hasMany(Payment, {
  foreignKey: "bookingId",
  as: "payments"
});

Payment.belongsTo(Booking, {
  foreignKey: "bookingId",
  as: "booking"
});

// Booking, payment, and ticket records are retained for audit history.
Booking.hasMany(Ticket, {
  foreignKey: "bookingId",
  as: "tickets"
});

Ticket.belongsTo(Booking, {
  foreignKey: "bookingId",
  as: "booking"
});

Event.hasMany(Ticket, {
  foreignKey: "eventId",
  as: "tickets"
});

Ticket.belongsTo(Event, {
  foreignKey: "eventId",
  as: "event"
});

User.hasMany(Ticket, {
  foreignKey: "userId",
  as: "tickets"
});

Ticket.belongsTo(User, {
  foreignKey: "userId",
  as: "user"
});

Payment.hasMany(PaymentEvent, {
  foreignKey: "paymentId",
  as: "events"
});

PaymentEvent.belongsTo(Payment, {
  foreignKey: "paymentId",
  as: "payment"
});

Event.hasMany(EventQrVisit, {
  foreignKey: "eventId",
  as: "qrVisits"
});

EventQrVisit.belongsTo(Event, {
  foreignKey: "eventId",
  as: "event"
});

Booking.hasOne(EventQrVisit, {
  foreignKey: "bookingId",
  as: "qrVisit"
});

EventQrVisit.belongsTo(Booking, {
  foreignKey: "bookingId",
  as: "booking"
});

// User → Review
User.hasMany(Review, {
  foreignKey: "userId",
  as: "reviews"
});

Review.belongsTo(User, {
  foreignKey: "userId",
  as: "user"
});

// Event → Review
Event.hasMany(Review, {
  foreignKey: "eventId",
  as: "reviews"
});

Review.belongsTo(Event, {
  foreignKey: "eventId",
  as: "event"
});

module.exports = {
  sequelize,
  User,
  Venue,
  Event,
  Booking,
  Payment,
  Ticket,
  PaymentEvent,
  EventQrVisit,
  Review
};