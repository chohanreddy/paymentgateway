const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Ticket = sequelize.define(
  "Ticket",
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

    eventId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    ticketReference: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: DataTypes.UUIDV4
    },

    qrToken: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true
    },

    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Standard"
    },

    status: {
      type: DataTypes.ENUM("issued", "checked_in", "refunded", "cancelled"),
      allowNull: false,
      defaultValue: "issued"
    },

    checkedInAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: "tickets",
    timestamps: true
  }
);

module.exports = Ticket;
