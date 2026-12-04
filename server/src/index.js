const app = require("./app");
const db = require("./db");
const { PORT, DB_PATH } = require("./config");

db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API running at http://localhost:${PORT}`);
      console.log(`SQLite database: ${DB_PATH}`);
    });
  })
  .catch((error) => {
    console.error("Could not start the salon server:", error);
    process.exit(1);
  });
