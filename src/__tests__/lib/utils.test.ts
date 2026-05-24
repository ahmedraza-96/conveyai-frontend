import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn (className merger)", () => {
  it("merges plain class strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("evaluates conditional class objects", () => {
    expect(cn("base", { active: true, hidden: false })).toBe("base active");
  });

  it("flattens arrays", () => {
    expect(cn(["a", "b"], ["c"])).toBe("a b c");
  });

  it("lets later tailwind utilities override earlier conflicts", () => {
    // tailwind-merge resolves conflicting utility classes — last one wins.
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("preserves non-conflicting tailwind classes", () => {
    expect(cn("p-2 text-sm", "font-bold")).toBe("p-2 text-sm font-bold");
  });
});
