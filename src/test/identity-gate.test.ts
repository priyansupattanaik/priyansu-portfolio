import { describe, expect, it } from "vitest";
import { hasIdentityToken } from "../lib/identity";

describe("identity invite gate", () => {
  it("detects netlify identity tokens in the url hash", () => {
    expect(hasIdentityToken("#invite_token=abc")).toBe(true);
    expect(hasIdentityToken("#confirmation_token=abc")).toBe(true);
    expect(hasIdentityToken("#recovery_token=abc")).toBe(true);
    expect(hasIdentityToken("")).toBe(false);
    expect(hasIdentityToken("#/")).toBe(false);
    expect(hasIdentityToken(undefined)).toBe(false);
    expect(hasIdentityToken(null)).toBe(false);
  });
});
