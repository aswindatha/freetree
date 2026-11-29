import type { CSSProperties } from "react";
import type { Theme, ThemeStyle } from "@/lib/types";

export const DEFAULT_THEME: Theme = {
  bg: "#ffffff",
  button: "#111827",
  buttonText: "#ffffff",
  style: "solid",
};

export const THEME_PRESETS: { name: string; theme: Theme }[] = [
  {
    name: "Classic",
    theme: {
      bg: "#ffffff",
      button: "#111827",
      buttonText: "#ffffff",
      style: "solid",
    },
  },
  {
    name: "Midnight",
    theme: {
      bg: "#0b0b0f",
      button: "#ffffff",
      buttonText: "#0b0b0f",
      style: "solid",
    },
  },
  {
    name: "Sage",
    theme: {
      bg: "#eaf3ec",
      button: "#14532d",
      buttonText: "#ffffff",
      style: "solid",
    },
  },
  {
    name: "Peach",
    theme: {
      bg: "#fff1e8",
      button: "#e2603b",
      buttonText: "#ffffff",
      style: "shadow",
    },
  },
  {
    name: "Ocean",
    theme: {
      bg: "#eef6ff",
      button: "#0b63ce",
      buttonText: "#ffffff",
      style: "outline",
    },
  },
  {
    name: "Lavender",
    theme: {
      bg: "#f3efff",
      button: "#5b3cc4",
      buttonText: "#ffffff",
      style: "shadow",
    },
  },
];

export const THEME_STYLES: ThemeStyle[] = ["solid", "outline", "shadow"];

export function isValidHex(value: string) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

function safeColor(value: unknown, fallback: string) {
  return typeof value === "string" && isValidHex(value) ? value : fallback;
}

/** Coerce a JSONB theme from the database into a complete, safe Theme object. */
export function normalizeTheme(input: unknown): Theme {
  const raw =
    input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const style = THEME_STYLES.includes(raw.style as ThemeStyle)
    ? (raw.style as ThemeStyle)
    : DEFAULT_THEME.style;

  return {
    bg: safeColor(raw.bg, DEFAULT_THEME.bg),
    button: safeColor(raw.button, DEFAULT_THEME.button),
    buttonText: safeColor(raw.buttonText, DEFAULT_THEME.buttonText),
    style,
  };
}

export function themeCssVars(theme: Theme): CSSProperties {
  return {
    "--bg": theme.bg,
    "--button": theme.button,
    "--button-text": theme.buttonText,
  } as CSSProperties;
}

export function buttonStyle(theme: Theme): CSSProperties {
  if (theme.style === "outline") {
    return {
      backgroundColor: "transparent",
      color: theme.button,
      border: `2px solid ${theme.button}`,
      boxShadow: "none",
    };
  }

  if (theme.style === "shadow") {
    return {
      backgroundColor: theme.button,
      color: theme.buttonText,
      border: "2px solid transparent",
      boxShadow: "0 12px 26px -12px rgba(0, 0, 0, 0.45)",
    };
  }

  return {
    backgroundColor: theme.button,
    color: theme.buttonText,
    border: "2px solid transparent",
    boxShadow: "none",
  };
}

/** Relative luminance for a #rgb / #rrggbb value (0 = black, 1 = white). */
function luminance(hex: string) {
  let value = hex.replace("#", "");
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  }
  const channels = [0, 2, 4].map((index) => {
    const channel = parseInt(value.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** Pick readable text for arbitrary background colors in the live preview. */
export function readableTextColor(background: string) {
  if (!isValidHex(background)) return "#111827";
  return luminance(background) > 0.5 ? "#111827" : "#f9fafb";
}
