import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COURSES } from "@/lib/courses";

// Each lesson has a long-form writeup at src/content/<course>/<lesson>.md
// next to its entry in courses.ts (see CONTRIBUTING.md). The app doesn't read
// the files yet, so nothing else notices if the two drift apart.
const contentDir = path.dirname(new URL(import.meta.url).pathname);

const expected = COURSES.flatMap((c) => c.lessons.map((l) => `${c.slug}/${l.slug}.md`)).sort();
const actual = readdirSync(contentDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((dir) =>
    readdirSync(path.join(contentDir, dir.name))
      .filter((file) => file.endsWith(".md"))
      .map((file) => `${dir.name}/${file}`)
  )
  .sort();

describe("lesson content files", () => {
  it("has a writeup for every lesson in courses.ts", () => {
    expect(expected.filter((file) => !actual.includes(file))).toEqual([]);
  });

  it("has no writeup without a lesson in courses.ts", () => {
    expect(actual.filter((file) => !expected.includes(file))).toEqual([]);
  });

  it.each(actual)("%s starts with a heading and isn't empty", (file) => {
    const text = readFileSync(path.join(contentDir, file), "utf8");
    expect(text.trim().length).toBeGreaterThan(200);
    expect(text.trimStart().startsWith("# ")).toBe(true);
  });
});
