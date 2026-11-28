const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const PaymentEvent = sequelize.define(
  "PaymentEvent",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    paymentId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    eventType: {
      type: DataTypes.STRING,
      allowNull: false
    },

    eventReference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },

    processedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "payment_events",
    timestamps: true
  }
);

module.exports = PaymentEvent;
