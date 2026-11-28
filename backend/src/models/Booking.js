const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Booking = sequelize.define(
  "Booking",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    eventId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    ticketQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },

    bookingReference: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: DataTypes.UUIDV4
    },

    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: "EUR"
    },

    source: {
      type: DataTypes.ENUM("website", "qr"),
      allowNull: false,
      defaultValue: "website"
    },

    status: {
      type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
      defaultValue: "pending"
    }
  },
  {
    tableName: "bookings",
    timestamps: true
  }
);

module.exports = Booking;