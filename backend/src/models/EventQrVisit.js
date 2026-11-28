const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const EventQrVisit = sequelize.define(
  "EventQrVisit",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    eventId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },

    visitReference: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: DataTypes.UUIDV4
    },

    visitedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "event_qr_visits",
    timestamps: false
  }
);

module.exports = EventQrVisit;
