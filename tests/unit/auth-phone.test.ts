import { describe, expect, it } from "vitest";

import {
  bangladeshiPhoneSchema,
  loginSchema,
  normalizeBangladeshiPhone,
} from "@/features/auth/schemas";

describe("Bangladeshi phone normalization", () => {
  it.each([
    ["1712345678", "01712345678"],
    ["01712345678", "01712345678"],
    ["+8801712345678", "01712345678"],
    ["+880 1712-345678", "01712345678"],
    ["017 1234-5678", "01712345678"],
    ["০১৭১২৩৪৫৬৭৮", "01712345678"],
    ["+৮৮০১৭১২৩৪৫৬৭৮", "01712345678"],
  ])("normalizes %s to the local 11-digit form", (input, expected) => {
    expect(normalizeBangladeshiPhone(input)).toBe(expected);
  });

  it.each([
    "01312345678",
    "01412345678",
    "01512345678",
    "01612345678",
    "01712345678",
    "01812345678",
    "01912345678",
  ])("keeps the supported prefix %s", (phone) => {
    expect(bangladeshiPhoneSchema.safeParse(phone).success).toBe(true);
  });

  it.each(["01212345678", "+8801212345678", "171234567", "17123456789"])(
    "rejects unsupported or incomplete number %s",
    (phone) => {
      expect(bangladeshiPhoneSchema.safeParse(phone).success).toBe(false);
    },
  );

  it("returns normalized phone data from login validation", () => {
    expect(
      loginSchema.parse({
        method: "phone",
        email: "",
        phone: "+880 1712-345678",
        password: "Password1",
      }),
    ).toMatchObject({ phone: "01712345678" });
  });
});
