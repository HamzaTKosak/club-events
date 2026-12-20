// Check the data of a new event.
// Returns an error text, or null if everything is OK.
// It is a pure function (no database, no request), so it is easy to test.
function validateEvent({ title, date, place } = {}) {
  if (typeof title !== "string" || title.trim() === "") return "Title is required";
  if (!date) return "Date is required";
  if (isNaN(new Date(date).getTime())) return "Date is not valid";
  if (typeof place !== "string" || place.trim() === "") return "Place is required";
  return null;
}

module.exports = { validateEvent };
