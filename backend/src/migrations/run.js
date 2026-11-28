require("dotenv").config();
const { sequelize } = require("../models");
const { up } = require("./2026-payment-ticket-workflow");

(async () => {
  await sequelize.sync();
  await up(sequelize.getQueryInterface());
  console.log("EventHive tables ready");
  await sequelize.close();
})().catch(async (error) => {
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
  await sequelize.close();
});
