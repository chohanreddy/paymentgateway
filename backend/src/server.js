require("dotenv").config();
const { createApp } = require("./app");
const port = Number(process.env.PORT || 5001);
createApp().listen(port, "127.0.0.1", () => {
  console.log(`EventHive API listening on http://127.0.0.1:${port}`);
});
