const { Op, Transaction } = require("sequelize");
const { Booking, Event, Venue, Payment, EventQrVisit } = require("../models");

const createBooking = async (req, res) => {
  const eventId = Number(req.body.eventId);
  const ticketQuantity = Number(req.body.ticketQuantity);

  if (
    !Number.isSafeInteger(eventId) ||
    eventId <= 0 ||
    !Number.isSafeInteger(ticketQuantity) ||
    ticketQuantity < 1 ||
    ticketQuantity > 10
  ) {
    return res.status(400).json({
      success: false,
      message: "Choose an event and between 1 and 10 tickets."
    });
  }

  let transaction;
  try {
    transaction = await Booking.sequelize.transaction({
      isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED
    });
    const event = await Event.findByPk(eventId, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!event || event.status !== "approved") {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "This event is not available for booking."
      });
    }

    if (event.availableTickets < ticketQuantity) {
      await transaction.rollback();
      return res.status(409).json({
        success: false,
        message: "Not enough tickets are available."
      });
    }

    const priceInCents = Math.round(Number(event.ticketPrice) * 100);
    if (!Number.isSafeInteger(priceInCents) || priceInCents <= 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "This event does not have a valid paid ticket price."
      });
    }

    const qrVisitReference =
      typeof req.body.qrVisitReference === "string"
        ? req.body.qrVisitReference
        : "";
    const qrVisit = qrVisitReference
      ? await EventQrVisit.findOne({
          where: {
            eventId,
            visitReference: qrVisitReference,
            bookingId: null,
            visitedAt: {
              [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
          },
          transaction,
          lock: transaction.LOCK.UPDATE
        })
      : null;

    const booking = await Booking.create(
      {
        userId: req.user.id,
        eventId,
        ticketQuantity,
        totalAmount: ((priceInCents * ticketQuantity) / 100).toFixed(2),
        currency: "EUR",
        source: qrVisit ? "qr" : "website",
        status: "pending"
      },
      { transaction }
    );

    if (qrVisit) {
      qrVisit.bookingId = booking.id;
      await qrVisit.save({ transaction });
    }

    event.availableTickets -= ticketQuantity;
    await event.save({ transaction });
    await transaction.commit();

    return res.status(201).json({
      success: true,
      booking
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    console.error("Booking creation failed:", error);
    return res.status(500).json({
      success: false,
      message: "The booking could not be created."
    });
  }
};

const myBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: {
        userId: req.user.id
      },
      include: [
        {
          model: Event,
          as: "event",
          include: [
            {
              model: Venue,
              as: "venue"
            }
          ]
        },
        {
          model: Payment,
          as: "payments",
          attributes: [
            "id",
            "amount",
            "currency",
            "method",
            "status",
            "paidAt"
          ]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Loading bookings failed:", error);
    return res.status(500).json({
      success: false,
      message: "Bookings could not be loaded."
    });
  }
};

const cancelBooking = async (req, res) => {
  let transaction;
  try {
    transaction = await Booking.sequelize.transaction();
    const booking = await Booking.findByPk(req.params.id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!booking) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.userId !== req.user.id && req.user.role !== "admin") {
      await transaction.rollback();
      return res.status(403).json({
        success: false,
        message: "You cannot cancel this booking."
      });
    }

    if (booking.status !== "pending") {
      await transaction.rollback();
      return res.status(409).json({
        success: false,
        message: "Only unpaid bookings can be cancelled here."
      });
    }

    const payment = await Payment.findOne({
      where: { bookingId: booking.id },
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (payment && (payment.molliePaymentId ||
      !["creating", "invalid"].includes(payment.status))) {
      await transaction.rollback();
      return res.status(409).json({
        success: false,
        message: "This payment may be active. Contact support before cancelling the booking."
      });
    }

    const event = await Event.findByPk(booking.eventId, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!event) {
      throw new Error("The event associated with this booking no longer exists.");
    }

    booking.status = "cancelled";
    await booking.save({ transaction });
    if (payment) {
      // No provider id means the attempt never reached Mollie and can be
      // closed safely while retaining the audit row.
      payment.status = "cancelled";
      await payment.save({ transaction });
    }
    event.availableTickets += booking.ticketQuantity;
    await event.save({ transaction });
    await transaction.commit();

    return res.json({
      success: true,
      booking
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    console.error("Booking cancellation failed:", error);
    return res.status(500).json({
      success: false,
      message: "The booking could not be cancelled."
    });
  }
};

module.exports = {
  createBooking,
  myBookings,
  cancelBooking
};
