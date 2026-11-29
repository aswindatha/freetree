import { describe, expect, it } from "vitest";

import { displayUrl, getInitials, isValidUsername, normalizeUrl } from "@/lib/utils";

describe("isValidUsername", () => {
  it("enforces the 3-30 lowercase/hyphen rule", () => {
    expect(isValidUsername("abc")).toBe(true);
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("Has-Caps")).toBe(false);
    expect(isValidUsername("under_score")).toBe(false);
  });
});

describe("normalizeUrl", () => {
  it("adds https to bare domains", () => {
    expect(normalizeUrl("example.com")).toBe("https://example.com/");
  });

  it("preserves paths and query strings", () => {
    expect(normalizeUrl("https://a.com/x?y=1")).toBe("https://a.com/x?y=1");
  });

  it("rejects unsafe or malformed input", () => {
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("data:text/html,x")).toBeNull();
    expect(normalizeUrl("not a url")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
  });
});

describe("displayUrl", () => {
  it("strips protocol and root slash for a tidy label", () => {
    expect(displayUrl("https://example.com/")).toBe("example.com");
    expect(displayUrl("https://example.com/about")).toBe("example.com/about");
  });
});

describe("getInitials", () => {
  it("uses up to two leading characters", () => {
    expect(getInitials("Ava Morgan", "avam")).toBe("AM");
    expect(getInitials("", "solo")).toBe("S");
  });
});
