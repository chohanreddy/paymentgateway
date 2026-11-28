const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isPaymentAmountValid,
  normalizeStatus,
  resolvePaymentStatus
} = require("../src/controllers/paymentController");

const payment = {
  amount: "0.30",
  currency: "EUR",
  molliePaymentId: "tr_5B8cwPMGnU"
};
const booking = {
  totalAmount: "0.30",
  currency: "EUR",
  bookingReference: "1bcd853e-5a4c-4bef-82e4-8d35b1bde19d"
};

test("validates the Mollie amount, currency, and booking reference", () => {
  assert.equal(
    isPaymentAmountValid(
      {
        id: payment.molliePaymentId,
        amount: { currency: "EUR", value: "0.30" },
        metadata: { bookingReference: booking.bookingReference }
      },
      payment,
      booking
    ),
    true
  );
});

test("rejects a Mollie amount that differs from the reserved booking", () => {
  assert.equal(
    isPaymentAmountValid(
      {
        id: payment.molliePaymentId,
        amount: { currency: "EUR", value: "0.31" },
        metadata: { bookingReference: booking.bookingReference }
      },
      payment,
      booking
    ),
    false
  );
});

test("rejects a payment with a different currency or booking reference", () => {
  assert.equal(
    isPaymentAmountValid(
      {
        id: payment.molliePaymentId,
        amount: { currency: "USD", value: "0.30" },
        metadata: { bookingReference: booking.bookingReference }
      },
      payment,
      booking
    ),
    false
  );
  assert.equal(
    isPaymentAmountValid(
      {
        id: payment.molliePaymentId,
        amount: { currency: "EUR", value: "0.30" },
        metadata: { bookingReference: "another-booking" }
      },
      payment,
      booking
    ),
    false
  );
});

test("normalizes Mollie cancellation status for booking lifecycle handling", () => {
  assert.equal(normalizeStatus("canceled"), "cancelled");
  assert.equal(normalizeStatus("partially_refunded"), "partially_refunded");
});

test("derives full and partial refund states from Mollie's authoritative amounts", () => {
  assert.equal(
    resolvePaymentStatus({
      status: "paid",
      amount: { value: "10.00" },
      amountRefunded: { value: "2.50" }
    }),
    "partially_refunded"
  );
  assert.equal(
    resolvePaymentStatus({
      status: "paid",
      amount: { value: "10.00" },
      amountRefunded: { value: "10.00" }
    }),
    "refunded"
  );
});
