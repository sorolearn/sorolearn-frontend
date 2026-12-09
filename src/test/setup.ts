import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs without globals, so Testing Library can't register its own
// cleanup. Without this, every render stays in the document for the rest of
// the file and later queries find duplicates.
afterEach(cleanup);
