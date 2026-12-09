import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CourseCard from "./CourseCard";
import { COURSES } from "@/lib/courses";

describe("CourseCard", () => {
  it.each(COURSES)("links to the $slug course and shows its level, title and lesson count", (course) => {
    render(<CourseCard course={course} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", `/course/${course.slug}`);
    expect(screen.getByText(course.title)).toBeInTheDocument();
    expect(screen.getByText(`${course.lessons.length} lessons`)).toBeInTheDocument();
    expect(screen.getByText(course.difficulty, { exact: false, selector: "span" })).toBeInTheDocument();
  });
});
