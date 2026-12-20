// Starts the API: npm start (node --env-file=.env server.js)
const app = require("./app.js");
const PORT = 3000;

// the secret for the tokens comes only from .env, never from the code
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to .env and start with npm start.");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server on http://localhost:${PORT}`);
});
