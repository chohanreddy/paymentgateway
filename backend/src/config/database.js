const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "eventhive_db",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    // Fixed local MySQL port; DB_PORT is intentionally ignored.
    port: 3306,
    dialect: "mysql",
    logging: false
  }
);

module.exports = sequelize;
