const { Op, col, fn } = require("sequelize");
const {
  Event,
  Venue,
  User,
  Booking,
  Payment,
  EventQrVisit
} = require("../models");

const createEvent = async (req, res) => {
  try {
    const {
      eventTitle,
      category,
      eventDate,
      eventTime,
      ticketPrice,
      totalTickets,
      description,
      image,
      venueId
    } = req.body;

    if (
      !eventTitle ||
      !category ||
      !eventDate ||
      !eventTime ||
      !ticketPrice ||
      !totalTickets ||
      !venueId
    ) {
      return res.status(400).json({
        success: false,
        message: "Required event details are missing"
      });
    }

    const venue = await Venue.findByPk(venueId);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: "Venue not found"
      });
    }

    if (venue.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Cannot create event for unapproved venue"
      });
    }

    const event = await Event.create({
      eventTitle,
      category,
      eventDate,
      eventTime,
      ticketPrice,
      totalTickets,
      availableTickets: totalTickets,
      description,
      image,
      venueId,
      organizerId: req.user.id,
      status: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully. Waiting for admin approval.",
      event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getEvents = async (req, res) => {
  try {
    const events = await Event.findAll({
      where: {
        status: "approved"
      },
      include: [
        {
          model: Venue,
          as: "venue"
        },
        {
          model: User,
          as: "organizer",
          attributes: ["id", "fullName"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({
      where: {
        id: req.params.id,
        status: "approved"
      },
      include: [
        {
          model: Venue,
          as: "venue"
        },
        {
          model: User,
          as: "organizer",
          attributes: ["id", "fullName"]
        }
      ]
    });

    if (!event || event.status !== "approved") {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const recordQrVisit = async (req, res) => {
  try {
    const event = await Event.findOne({
      where: { id: req.params.id, status: "approved" },
      attributes: ["id"]
    });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const visit = await EventQrVisit.create({ eventId: event.id });
    return res.status(201).json({
      success: true,
      visitReference: visit.visitReference
    });
  } catch (error) {
    console.error("Recording event QR visit failed:", error);
    return res.status(500).json({
      success: false,
      message: "QR visit could not be recorded."
    });
  }
};

const getOrganizerDashboard = async (req, res) => {
  try {
    const events = await Event.findAll({
      where: req.user.role === "admin" ? {} : { organizerId: req.user.id },
      include: [{ model: Venue, as: "venue" }],
      order: [["createdAt", "DESC"]]
    });
    const eventIds = events.map((event) => event.id);
    if (eventIds.length === 0) {
      return res.json({
        success: true,
        totals: {
          revenue: 0,
          successfulPayments: 0,
          pendingPayments: 0,
          failedPayments: 0,
          refundedPayments: 0,
          qrBookings: 0,
          qrVisits: 0,
          qrConversionRate: 0,
          averageOrderValue: 0
        },
        events: []
      });
    }

    const [bookings, visits] = await Promise.all([
      Booking.findAll({
        where: { eventId: { [Op.in]: eventIds } },
        include: [
          {
            model: Payment,
            as: "payments",
            attributes: ["amount", "status", "method"]
          }
        ]
      }),
      EventQrVisit.findAll({
        where: { eventId: { [Op.in]: eventIds } },
        attributes: [
          "eventId",
          [fn("COUNT", col("id")), "visitCount"]
        ],
        group: ["eventId"],
        raw: true
      })
    ]);

    const visitsByEvent = new Map(
      visits.map((visit) => [Number(visit.eventId), Number(visit.visitCount)])
    );
    const metricsByEvent = events.map((event) => {
      const eventBookings = bookings.filter(
        (booking) => booking.eventId === event.id
      );
      const payments = eventBookings.flatMap((booking) => booking.payments || []);
      const successful = payments.filter((payment) => payment.status === "paid");
      const revenue = successful.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      );
      const qrBookings = eventBookings.filter(
        (booking) => booking.source === "qr"
      ).length;
      const qrVisits = visitsByEvent.get(event.id) || 0;

      return {
        id: event.id,
        eventTitle: event.eventTitle,
        status: event.status,
        venue: event.venue,
        revenue: Number(revenue.toFixed(2)),
        successfulPayments: successful.length,
        pendingPayments: payments.filter((payment) =>
          ["pending", "open", "authorized"].includes(payment.status)
        ).length,
        failedPayments: payments.filter((payment) =>
          ["failed", "cancelled", "expired"].includes(payment.status)
        ).length,
        refundedPayments: payments.filter((payment) =>
          ["refunded", "partially_refunded"].includes(payment.status)
        ).length,
        qrBookings,
        qrVisits,
        qrConversionRate:
          qrVisits === 0 ? 0 : Number(((qrBookings / qrVisits) * 100).toFixed(1))
      };
    });

    const totals = metricsByEvent.reduce(
      (summary, event) => ({
        revenue: summary.revenue + event.revenue,
        successfulPayments: summary.successfulPayments + event.successfulPayments,
        pendingPayments: summary.pendingPayments + event.pendingPayments,
        failedPayments: summary.failedPayments + event.failedPayments,
        refundedPayments: summary.refundedPayments + event.refundedPayments,
        qrBookings: summary.qrBookings + event.qrBookings,
        qrVisits: summary.qrVisits + event.qrVisits
      }),
      {
        revenue: 0,
        successfulPayments: 0,
        pendingPayments: 0,
        failedPayments: 0,
        refundedPayments: 0,
        qrBookings: 0,
        qrVisits: 0
      }
    );
    totals.revenue = Number(totals.revenue.toFixed(2));
    totals.qrConversionRate =
      totals.qrVisits === 0
        ? 0
        : Number(((totals.qrBookings / totals.qrVisits) * 100).toFixed(1));
    totals.averageOrderValue =
      totals.successfulPayments === 0
        ? 0
        : Number((totals.revenue / totals.successfulPayments).toFixed(2));

    return res.json({
      success: true,
      totals,
      events: metricsByEvent
    });
  } catch (error) {
    console.error("Loading organizer dashboard failed:", error);
    return res.status(500).json({
      success: false,
      message: "Organizer dashboard could not be loaded."
    });
  }
};

const myEvents = async (req, res) => {
  try {
    const events = await Event.findAll({
      where: {
        organizerId: req.user.id
      },
      include: [
        {
          model: Venue,
          as: "venue"
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  myEvents,
  recordQrVisit,
  getOrganizerDashboard
};