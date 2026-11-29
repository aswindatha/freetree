import { describe, expect, it } from "vitest";

import {
  sanitizeText,
  sanitizeTheme,
  validateLinkInput,
  validateUsername,
} from "@/lib/validation";

describe("sanitizeText", () => {
  it("trims and caps length", () => {
    expect(sanitizeText("  hello  ", 10)).toBe("hello");
    expect(sanitizeText("abcdefghij", 5)).toBe("abcde");
  });

  it("strips control characters but keeps newlines and tabs", () => {
    expect(sanitizeText("a\u0000b\u001Fc", 10)).toBe("abc");
    expect(sanitizeText("line1\nline2", 20)).toContain("\n");
  });

  it("returns empty for non-strings", () => {
    expect(sanitizeText(null, 10)).toBe("");
    expect(sanitizeText(undefined, 10)).toBe("");
    expect(sanitizeText(123, 10)).toBe("");
  });
});

describe("validateUsername", () => {
  it("accepts a well-formed username and lowercases it", () => {
    expect(validateUsername("  Ava-2 ").value).toBe("ava-2");
  });

  it("rejects too-short and illegal characters", () => {
    expect(validateUsername("ab").error).toBeTruthy();
    expect(validateUsername("bad name!").error).toBeTruthy();
  });

  it("rejects reserved usernames", () => {
    expect(validateUsername("dashboard").error).toMatch(/reserved/i);
    expect(validateUsername("api").error).toMatch(/reserved/i);
  });
});

describe("validateLinkInput", () => {
  it("normalizes a bare domain to https and returns clean fields", () => {
    const result = validateLinkInput({ title: " Portfolio ", url: "example.com" });
    expect(result.error).toBeUndefined();
    expect(result.value?.title).toBe("Portfolio");
    expect(result.value?.url).toBe("https://example.com/");
  });

  it("rejects an empty title", () => {
    expect(validateLinkInput({ title: "   ", url: "https://a.com" }).error).toMatch(
      /title/i,
    );
  });

  it("rejects non-http(s) schemes such as javascript:", () => {
    expect(
      validateLinkInput({ title: "x", url: "javascript:alert(1)" }).error,
    ).toMatch(/url/i);
  });
});

describe("sanitizeTheme", () => {
  it("passes through a complete, valid theme", () => {
    const theme = { bg: "#ffffff", button: "#111827", buttonText: "#fff", style: "outline" };
    const result = sanitizeTheme(theme);
    expect(result.error).toBeUndefined();
    expect(result.value).toEqual(theme);
  });

  it("falls back to solid for an unknown style", () => {
    const result = sanitizeTheme({
      bg: "#ffffff",
      button: "#000000",
      buttonText: "#ffffff",
      style: "glow",
    });
    expect(result.value?.style).toBe("solid");
  });

  it("rejects non-hex colors", () => {
    const result = sanitizeTheme({
      bg: "red",
      button: "#000000",
      buttonText: "#ffffff",
      style: "solid",
    });
    expect(result.error).toMatch(/hex/i);
  });
});
