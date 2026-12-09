import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Footer from "./Footer";

describe("Footer", () => {
  it("links to the learning paths and community pages inside the app", () => {
    render(<Footer />);

    expect(screen.getByRole("link", { name: "Beginner path" })).toHaveAttribute("href", "/course/beginner");
    expect(screen.getByRole("link", { name: "Intermediate path" })).toHaveAttribute("href", "/course/intermediate");
    expect(screen.getByRole("link", { name: "Advanced path" })).toHaveAttribute("href", "/course/advanced");
    expect(screen.getByRole("link", { name: "Leaderboard" })).toHaveAttribute("href", "/leaderboard");
    expect(screen.getByRole("link", { name: "On-chain certificates" })).toHaveAttribute("href", "/certificate");
  });

  // The original monorepo (sorolearn/sorolearn) is archived: links there go
  // to a read-only repo with no LICENSE or CONTRIBUTING for this app.
  it("points GitHub, contributing and license links at the frontend repo, not the archived monorepo", () => {
    render(<Footer />);

    const external = ["GitHub", "Contributing content", "MIT License"].map((name) =>
      screen.getByRole("link", { name })
    );
    for (const link of external) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/github\.com\/sorolearn\/sorolearn-frontend(\/|$)/);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});
