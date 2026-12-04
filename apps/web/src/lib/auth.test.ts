import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken } from "./auth";

describe("auth security utilities", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("MoonDosa2026!");
    expect(hash).toContain(":");
    expect(verifyPassword("MoonDosa2026!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens", () => {
    const token = signSessionToken("user_123");
    const verified = verifySessionToken(token);
    expect(verified?.uid).toBe("user_123");
    expect(verifySessionToken(token + "tampered")).toBeNull();
  });
});
