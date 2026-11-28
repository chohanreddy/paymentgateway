const { DataTypes } = require("sequelize");

const addColumnIfMissing = async (queryInterface, tableName, columnName, definition) => {
  const columns = await queryInterface.describeTable(tableName);
  if (!columns[columnName]) {
    await queryInterface.addColumn(tableName, columnName, definition);
  }
};

const ensureUniqueIndex = async (queryInterface, tableName, fields, name) => {
  const indexes = await queryInterface.showIndex(tableName);
  const hasUniqueIndex = indexes.some(
    (index) =>
      index.unique &&
      index.fields?.map((field) => field.attribute || field.name).join(",") ===
        fields.join(",")
  );
  if (!hasUniqueIndex) {
    await queryInterface.addIndex(tableName, fields, { name, unique: true });
  }
};

const ensureIndex = async (queryInterface, tableName, fields, name) => {
  const indexes = await queryInterface.showIndex(tableName);
  const hasNonUniqueIndex = indexes.some(
    (index) =>
      !index.unique &&
      index.fields?.map((field) => field.attribute || field.name).join(",") ===
        fields.join(",")
  );
  if (!hasNonUniqueIndex) {
    await queryInterface.addIndex(tableName, fields, { name });
  }
};

const up = async (queryInterface) => {
  await addColumnIfMissing(queryInterface, "bookings", "bookingReference", {
    type: DataTypes.UUID,
    allowNull: true
  });
  await addColumnIfMissing(queryInterface, "bookings", "currency", {
    type: DataTypes.STRING(3),
    allowNull: false,
    defaultValue: "EUR"
  });
  await addColumnIfMissing(queryInterface, "bookings", "source", {
    type: DataTypes.ENUM("website", "qr"),
    allowNull: false,
    defaultValue: "website"
  });

  await queryInterface.sequelize.query(
    "UPDATE `bookings` SET `bookingReference` = UUID() WHERE `bookingReference` IS NULL"
  );
  await queryInterface.changeColumn("bookings", "bookingReference", {
    type: DataTypes.UUID,
    allowNull: false
  });
  await ensureUniqueIndex(
    queryInterface,
    "bookings",
    ["bookingReference"],
    "bookings_booking_reference_unique"
  );
  await queryInterface.changeColumn("bookings", "status", {
    type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
    allowNull: false,
    defaultValue: "pending"
  });
  await queryInterface.changeColumn("bookings", "userId", {
    type: DataTypes.INTEGER,
    allowNull: false
  });
  await queryInterface.changeColumn("bookings", "eventId", {
    type: DataTypes.INTEGER,
    allowNull: false
  });

  await addColumnIfMissing(queryInterface, "payments", "molliePaymentId", {
    type: DataTypes.STRING,
    allowNull: true
  });
  await addColumnIfMissing(queryInterface, "payments", "idempotencyKey", {
    type: DataTypes.UUID,
    allowNull: true
  });
  await addColumnIfMissing(queryInterface, "payments", "checkoutUrl", {
    type: DataTypes.TEXT,
    allowNull: true
  });
  await addColumnIfMissing(queryInterface, "payments", "currency", {
    type: DataTypes.STRING(3),
    allowNull: false,
    defaultValue: "EUR"
  });
  await addColumnIfMissing(queryInterface, "payments", "paidAt", {
    type: DataTypes.DATE,
    allowNull: true
  });
  await queryInterface.sequelize.query(
    "UPDATE `payments` SET `idempotencyKey` = UUID() WHERE `idempotencyKey` IS NULL"
  );
  await queryInterface.changeColumn("payments", "idempotencyKey", {
    type: DataTypes.UUID,
    allowNull: false
  });
  await queryInterface.changeColumn("payments", "method", {
    type: DataTypes.STRING,
    allowNull: true
  });
  await queryInterface.changeColumn("payments", "status", {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "pending"
  });
  await queryInterface.changeColumn("payments", "bookingId", {
    type: DataTypes.INTEGER,
    allowNull: false
  });

  await ensureUniqueIndex(
    queryInterface,
    "payments",
    ["molliePaymentId"],
    "payments_mollie_payment_id_unique"
  );
  await ensureUniqueIndex(
    queryInterface,
    "payments",
    ["idempotencyKey"],
    "payments_idempotency_key_unique"
  );

  await ensureIndex(
    queryInterface,
    "payments",
    ["bookingId"],
    "payments_booking_id_index"
  );
  const paymentIndexes = await queryInterface.showIndex("payments");
  for (const index of paymentIndexes) {
    if (
      index.unique &&
      index.fields?.length === 1 &&
      (index.fields[0].attribute || index.fields[0].name) === "bookingId"
    ) {
      await queryInterface.removeIndex("payments", index.name);
    }
  }
};

module.exports = { up };
