const { randomBytes } = require("node:crypto");
const { Booking, Event, Venue, Payment, PaymentEvent, Ticket } = require("../models");
const { getMollieClient, getPaymentWebhookUrl } = require("../services/mollieClient");

const terminalFailures = new Set(["failed", "cancelled", "expired"]);
const reversals = new Set(["refunded", "partially_refunded", "charged_back"]);

function normalizeStatus(status) {
  return status === "canceled" ? "cancelled" : status;
}

function resolvePaymentStatus(remote) {
  const status = normalizeStatus(remote?.status);
  if (!["open", "pending", "authorized", "paid", "failed", "cancelled", "expired", "refunded", "partially_refunded", "charged_back"].includes(status)) return "invalid";
  if (status !== "paid") return status;
  const amount = Number(remote.amount?.value);
  const refunded = Number(remote.amountRefunded?.value || 0);
  if (Number.isFinite(amount) && Number.isFinite(refunded) && refunded > 0) {
    return refunded >= amount ? "refunded" : "partially_refunded";
  }
  return "paid";
}

function isPaymentAmountValid(remote, payment, booking) {
  const expected = Number(booking.totalAmount).toFixed(2);
  return remote?.id === payment.molliePaymentId &&
    remote?.amount?.currency === "EUR" && payment.currency === "EUR" && booking.currency === "EUR" &&
    remote.amount.value === expected && Number(payment.amount).toFixed(2) === expected &&
    remote.metadata?.bookingReference === booking.bookingReference;
}

function checkoutUrlFrom(remote) {
  const href = remote?._links?.checkout?.href;
  try {
    const url = new URL(href);
    if (url.protocol === "https:" && (url.hostname === "mollie.com" || url.hostname.endsWith(".mollie.com"))) return url.href;
  } catch { /* Missing or malformed checkout link */ }
  return null;
}

function configurationError(message) {
  return { success: false, code: "PAYMENT_CONFIGURATION_ERROR", message };
}

async function createPayment(req, res) {
  const bookingId = Number(req.body.bookingId);
  if (!Number.isSafeInteger(bookingId) || bookingId < 1) return res.status(400).json({ message: "Invalid booking." });
  let client;
  let webhookUrl;
  try {
    client = getMollieClient();
    webhookUrl = getPaymentWebhookUrl();
  } catch (error) {
    return res.status(503).json(configurationError(error.message));
  }

  try {
    // The key is stored before the remote call, so network retries use the same
    // provider request. A booking can have only one payment attempt.
    await Booking.sequelize.transaction(async (transaction) => {
      const booking = await Booking.findByPk(bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking || booking.userId !== req.user.id) throw Object.assign(new Error("Booking not found."), { statusCode: 404 });
      if (booking.status !== "pending") throw Object.assign(new Error("Booking is not awaiting payment."), { statusCode: 409 });
      const existing = await Payment.findOne({ where: { bookingId }, transaction, lock: transaction.LOCK.UPDATE });
      if (!existing) await Payment.create({ bookingId, amount: booking.totalAmount, currency: booking.currency, status: "creating" }, { transaction });
    });

    const outcome = await Booking.sequelize.transaction(async (transaction) => {
      const booking = await Booking.findByPk(bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      const payment = await Payment.findOne({ where: { bookingId }, transaction, lock: transaction.LOCK.UPDATE });
      if (booking.status !== "pending") return { statusCode: 409, message: "Booking is not awaiting payment." };
      if (payment.checkoutUrl && ["open", "pending", "authorized"].includes(payment.status)) {
        return { checkoutUrl: payment.checkoutUrl, bookingReference: booking.bookingReference };
      }
      if (payment.status !== "creating" && payment.status !== "pending") {
        return { statusCode: 409, message: "This booking cannot start another payment." };
      }
      if (Date.now() - new Date(payment.createdAt).getTime() > 55 * 60 * 1000) {
        return { statusCode: 409, message: "Payment creation needs manual review; no new payment was started." };
      }
      let remote;
      try {
        const redirect = new URL("/payment/result", process.env.FRONTEND_URL || "http://127.0.0.1:5173");
        redirect.searchParams.set("booking", booking.bookingReference);
        remote = await client.payments.create({
          idempotencyKey: payment.idempotencyKey,
          paymentRequest: {
            amount: { currency: "EUR", value: Number(booking.totalAmount).toFixed(2) },
            description: `EventHive booking ${booking.bookingReference}`,
            redirectUrl: redirect.href,
            webhookUrl,
            metadata: { bookingReference: booking.bookingReference },
            locale: "fr_FR"
          }
        });
      } catch (error) {
        // Keep the persisted idempotency key for a safe retry after an uncertain network result.
        return { statusCode: 502, message: "Mollie checkout is temporarily unavailable. Retry this booking." };
      }
      const checkoutUrl = checkoutUrlFrom(remote);
      if (!remote?.id || !checkoutUrl || remote.amount?.currency !== "EUR" ||
          remote.amount.value !== Number(booking.totalAmount).toFixed(2) ||
          remote.metadata?.bookingReference !== booking.bookingReference) {
        payment.status = "invalid";
        await payment.save({ transaction });
        return { statusCode: 502, message: "Mollie returned inconsistent payment data. Contact support." };
      }
      payment.molliePaymentId = remote.id;
      payment.checkoutUrl = checkoutUrl;
      payment.status = resolvePaymentStatus(remote);
      await payment.save({ transaction });
      return { checkoutUrl, bookingReference: booking.bookingReference, createdPaymentId: remote.id };
    });
    if (outcome.statusCode) return res.status(outcome.statusCode).json({ success: false, message: outcome.message });
    if (outcome.createdPaymentId) {
      // A webhook may have arrived before the provider ID was committed.
      try { await reconcileProviderPayment(outcome.createdPaymentId, client); }
      catch { /* A subsequent webhook can retry this refresh. */ }
    }
    return res.json({ success: true, checkoutUrl: outcome.checkoutUrl, bookingReference: outcome.bookingReference });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ success: false, message: error.statusCode ? error.message : "Checkout could not be created." });
  }
}

async function reconcileProviderPayment(paymentId, client = getMollieClient()) {
  const indexed = await Payment.findOne({ where: { molliePaymentId: paymentId } });
  if (!indexed) return { ignored: true };
  const remote = await client.payments.get({ paymentId });
  return Booking.sequelize.transaction(async (transaction) => {
    // Always lock booking before payment and ticket mutations. This is the same
    // order as checkout creation, cancellation, and check-in.
    const booking = await Booking.findByPk(indexed.bookingId, { transaction, lock: transaction.LOCK.UPDATE });
    const payment = await Payment.findByPk(indexed.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!booking || payment.molliePaymentId !== paymentId) return { ignored: true };
    if (!isPaymentAmountValid(remote, payment, booking)) {
      payment.status = "invalid";
      await payment.save({ transaction });
      await Ticket.update({ status: "cancelled" }, { where: { bookingId: booking.id, status: "issued" }, transaction });
      return { invalid: true };
    }
    const status = resolvePaymentStatus(remote);
    if (status === "invalid") {
      payment.status = "invalid";
      await payment.save({ transaction });
      return { invalid: true };
    }
    if (booking.status === "cancelled" && status === "paid") {
      payment.status = "invalid";
      await payment.save({ transaction });
      return { invalid: true };
    }
    if (reversals.has(status)) {
      payment.status = status;
      await payment.save({ transaction });
      await Ticket.update({ status: "refunded" }, { where: { bookingId: booking.id, status: "issued" }, transaction });
      return { status };
    }
    if (booking.status === "confirmed") return { status: payment.status };
    if (status === "paid") {
      payment.status = "paid";
      payment.paidAt = remote.paidAt ? new Date(remote.paidAt) : new Date();
      await payment.save({ transaction });
      booking.status = "confirmed";
      await booking.save({ transaction });
      for (let index = 0; index < booking.ticketQuantity; index++) {
        await Ticket.create({ bookingId: booking.id, eventId: booking.eventId,
          userId: booking.userId, qrToken: randomBytes(32).toString("hex") }, { transaction });
      }
      return { status: "paid" };
    }
    payment.status = status;
    await payment.save({ transaction });
    if (terminalFailures.has(status)) {
      booking.status = "cancelled";
      await booking.save({ transaction });
      const event = await Event.findByPk(booking.eventId, { transaction, lock: transaction.LOCK.UPDATE });
      event.availableTickets += booking.ticketQuantity;
      await event.save({ transaction });
    }
    return { status };
  });
}

async function processMollieWebhook(req, res) {
  const id = req.body?.id;
  if (typeof id !== "string" || !/^tr_[A-Za-z0-9]+$/.test(id)) return res.status(400).send("Invalid payment id");
  try {
    const outcome = await reconcileProviderPayment(id);
    if (outcome.ignored) return res.status(503).send("Payment not yet recorded");
    return res.status(200).send("ok");
  } catch {
    // A non-2xx response asks Mollie to retry after transient API/DB failures.
    return res.status(503).send("Payment status unavailable");
  }
}

async function getPaymentStatus(req, res) {
  try {
    const booking = await Booking.findOne({ where: { bookingReference: req.params.bookingReference, userId: req.user.id },
      include: [{ model: Event, as: "event", include: [{ model: Venue, as: "venue" }] },
        { model: Payment, as: "payments", attributes: ["status", "checkoutUrl", "amount", "currency"] },
        { model: Ticket, as: "tickets", attributes: ["ticketReference", "status"] }] });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    const data = booking.toJSON();
    data.checkoutUrl = data.status === "pending" && ["open", "pending", "authorized"].includes(data.payments[0]?.status)
      ? data.payments[0].checkoutUrl : null;
    data.payments = data.payments.map(({ checkoutUrl: _checkoutUrl, ...payment }) => payment);
    return res.json({ success: true, booking: data });
  } catch { return res.status(500).json({ message: "Payment status could not be loaded." }); }
}

async function myPayments(req, res) {
  const payments = await Payment.findAll({ include: [{ model: Booking, as: "booking", where: { userId: req.user.id } }] });
  res.json({ success: true, payments });
}

async function getAllPayments(_req, res) {
  const payments = await Payment.findAll({ order: [["createdAt", "DESC"]] });
  res.json({ success: true, payments });
}

module.exports = { createPayment, processMollieWebhook, getPaymentStatus, myPayments,
  getAllPayments, reconcileProviderPayment, isPaymentAmountValid, normalizeStatus,
  resolvePaymentStatus, checkoutUrlFrom };
