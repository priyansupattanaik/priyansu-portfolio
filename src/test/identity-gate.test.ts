import { describe, expect, it } from "vitest";
import { extractIdentityToken, hasIdentityToken } from "../lib/identity";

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

  it("extracts tokens from hash or mangled query strings", () => {
    expect(extractIdentityToken("#invite_token=abc", "")).toBe("#invite_token=abc");
    expect(extractIdentityToken("", "?invite_token=abc")).toBe("#invite_token=abc");
    expect(extractIdentityToken("", "?x=1&recovery_token=abc&y=2")).toBe(
      "#recovery_token=abc",
    );
    expect(extractIdentityToken("", "")).toBe("");
    expect(extractIdentityToken("#/", "")).toBe("");
    expect(extractIdentityToken(undefined, undefined)).toBe("");
  });
});
