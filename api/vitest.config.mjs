import { defineConfig } from "vitest/config";

// The tests use their own database (events_test), never the real data
export default defineConfig({
  test: {
    env: {
      DATABASE_URL: "postgresql://postgres:dev@localhost:5432/events_test",
      JWT_SECRET: "test-secret"
    },
    // the test files share one database, so they run one after another
    fileParallelism: false
  }
});
