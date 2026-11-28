require("dotenv").config();
const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { sequelize, User, Venue, Event } = require("../models");

(async () => {
  const file = pathToFileURL(path.resolve(__dirname, "../../../frontend/src/data/events.js"));
  const { events } = await import(file.href);
  await sequelize.authenticate();
  const [organizer] = await User.findOrCreate({ where: { email: "seed-organizer@eventhive.invalid" },
    defaults: { fullName: "EventHive Paris", password: await bcrypt.hash(randomBytes(32).toString("hex"), 10), role: "organizer" } });
  for (const event of events) {
    const [venue] = await Venue.findOrCreate({ where: { venueName: event.venue }, defaults: {
      location: event.location, capacity: event.totalTickets, pricePerDay: "0.00",
      description: event.venue, image: event.image, ownerId: organizer.id, status: "approved"
    } });
    await Event.findOrCreate({ where: { eventTitle: event.title }, defaults: {
      category: event.category, eventDate: event.date, eventTime: `${event.time}:00`,
      ticketPrice: "0.10", availableTickets: event.availableTickets,
      totalTickets: event.totalTickets, description: event.details || event.description,
      image: event.image, venueId: venue.id, organizerId: organizer.id, status: "approved"
    } });
  }
  await sequelize.close();
  console.log(`Seeded up to ${events.length} Paris events`);
})().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
  await sequelize.close();
});
