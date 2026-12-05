import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TagPage, { generateStaticParams, generateMetadata } from "./[slug]/page";
import TagIndexPage from "./page";
import TagsPage from "../tags/page";

describe("Tag Route Engine & UI Components", () => {
  it("generates static params including guide tags, profile tags, and role skills", () => {
    const staticParams = generateStaticParams();
    const slugs = staticParams.map((p) => p.slug);

    expect(slugs).toContain("nextjs");
    expect(slugs).toContain("python");
    expect(slugs).toContain("react");
  });

  it("generates metadata for tags", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "nextjs" }),
    });
    expect(meta.title).toContain("Next.js Experience & Tagged Content");
  });

  it("renders TagPage for 'nextjs' tag showing matching guides", async () => {
    const jsx = await TagPage({
      params: Promise.resolve({ slug: "nextjs" }),
    });
    render(jsx);

    expect(screen.getAllByText("Next.js")[0]).toBeInTheDocument();
    expect(screen.getByText("Tagged Topic / Skill Page")).toBeInTheDocument();
  });

  it("renders TagPage for 'cli' tag showing matching content cards", async () => {
    const jsx = await TagPage({
      params: Promise.resolve({ slug: "cli" }),
    });
    render(jsx);

    expect(screen.getAllByText("CLI")[0]).toBeInTheDocument();
    expect(screen.getByText("Tagged Topic / Skill Page")).toBeInTheDocument();
  });

  it("renders TagIndexPage listing tags organized by category", async () => {
    const jsx = await TagIndexPage();
    render(jsx);

    expect(screen.getByText(/Browse by Topic & Technology/i)).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
    expect(screen.getByText("AI & Agentic Systems")).toBeInTheDocument();
  });

  it("renders TagsPage identically to TagIndexPage", async () => {
    const jsx = await TagsPage();
    render(jsx);

    expect(screen.getByText(/Browse by Topic & Technology/i)).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
  });
});
