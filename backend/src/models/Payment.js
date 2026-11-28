const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Payment = sequelize.define(
  "Payment",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },

    method: {
      type: DataTypes.STRING,
      allowNull: true
    },

    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending"
    },

    transactionId: {
      type: DataTypes.STRING,
      allowNull: true
    },

    molliePaymentId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },

    idempotencyKey: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: DataTypes.UUIDV4
    },

    checkoutUrl: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: "EUR"
    },

    paidAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: "payments",
    timestamps: true
  }
);

module.exports = Payment;