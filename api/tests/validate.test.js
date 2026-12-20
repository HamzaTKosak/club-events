// Unit tests: one small function, no server and no database
import { describe, it, expect } from "vitest";
import { validateEvent } from "../validate.js";

const good = { title: "Hackathon", date: "2026-12-30", place: "Computer Lab 2" };

describe("validateEvent", () => {
  it("accepts a good event", () => {
    expect(validateEvent(good)).toBeNull();
  });

  it("needs a title", () => {
    // Arrange
    const input = { ...good, title: "" };
    // Act
    const error = validateEvent(input);
    // Assert
    expect(error).toBe("Title is required");
  });

  it("refuses a title with only spaces", () => {
    expect(validateEvent({ ...good, title: "   " })).toBe("Title is required");
  });

  it("needs a date", () => {
    expect(validateEvent({ ...good, date: undefined })).toBe("Date is required");
  });

  it("refuses a wrong date", () => {
    expect(validateEvent({ ...good, date: "hello" })).toBe("Date is not valid");
  });

  it("needs a place", () => {
    expect(validateEvent({ ...good, place: "" })).toBe("Place is required");
  });

  it("works when there is no data at all", () => {
    expect(validateEvent(undefined)).toBe("Title is required");
  });
});
