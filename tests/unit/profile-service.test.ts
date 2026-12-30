import { describe, expect, it } from "vitest";

import {
  emailContactSchema,
  fullNameSchema,
  normalizeProfileAddress,
  phoneCodeSchema,
  phoneContactSchema,
  profileAddressSchema,
  validateAvatarFile,
} from "@/features/profile/schemas";
import {
  createMockProfileService,
  createUnavailableProfileService,
} from "@/features/profile/services/mock-profile-service";

const validCode = "123456";
const bangladeshiPhonePattern = /^01\d{9}$/;

describe("mock profile service", () => {
  it("seeds a demo email with no phone number when no identity is in memory", async () => {
    const service = createMockProfileService({ delay: 0 });
    const profile = await service.getProfile();

    expect(profile.email.verified).toBe(false);
    expect(profile.email.value).toContain("@");
    // A session carries a single identifier, so the other contact starts absent.
    expect(profile.phone.value).toBeNull();
    expect(profile.phone.verified).toBe(false);
    expect(profile.avatarUrl).toBeNull();
    expect(profile.fullName.length).toBeGreaterThan(0);
  });

  it("adds a phone number in an unverified state", async () => {
    const service = createMockProfileService({ delay: 0 });

    const updated = await service.updatePhone("  01712345678  ");
    expect(updated.phone.value).toBe("01712345678");
    expect(updated.phone.value).toMatch(bangladeshiPhonePattern);
    expect(updated.phone.verified).toBe(false);
  });

  it("returns an email to unverified when it is changed", async () => {
    const service = createMockProfileService({ delay: 0 });
    const { token } = await service.requestEmailLink();
    await service.confirmEmailLink(token);
    expect((await service.getProfile()).email.verified).toBe(true);

    const updated = await service.updateEmail("updated@example.com");
    expect(updated.email.value).toBe("updated@example.com");
    expect(updated.email.verified).toBe(false);
    expect((await service.getProfile()).email.verified).toBe(false);
  });

  it("trims and persists the full name", async () => {
    const service = createMockProfileService({ delay: 0 });

    const updated = await service.updateFullName("  Nadia Rahman  ");
    expect(updated.fullName).toBe("Nadia Rahman");

    const reread = await service.getProfile();
    expect(reread.fullName).toBe("Nadia Rahman");
  });

  it("sets and removes the avatar", async () => {
    const service = createMockProfileService({ delay: 0 });

    const withAvatar = await service.updateAvatar("data:image/png;base64,AAAA");
    expect(withAvatar.avatarUrl).toBe("data:image/png;base64,AAAA");

    const withoutAvatar = await service.removeAvatar();
    expect(withoutAvatar.avatarUrl).toBeNull();
  });

  it("seeds a null address and stores a copied address and geo point", async () => {
    const service = createMockProfileService({ delay: 0 });
    expect((await service.getProfile()).address).toBeNull();

    const input = {
      housePlotNumber: "12/A",
      roadNumber: "5",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: "1209",
      geoPoint: {
        latitude: 23.75,
        longitude: 90.39,
        address: "Dhanmondi, Dhaka",
        placeId: "place-1",
      },
    };

    const updated = await service.updateAddress(input);
    expect(updated.address).toEqual(input);

    // The stored copy must not share a reference with the caller's input or the
    // returned snapshot (mutating one must not affect the service state).
    input.area = "Mutated";
    if (updated.address?.geoPoint) {
      updated.address.geoPoint.latitude = 0;
    }
    expect((await service.getProfile()).address).toMatchObject({
      area: "Dhanmondi",
      geoPoint: { latitude: 23.75 },
    });
  });

  it("removes a stored address", async () => {
    const service = createMockProfileService({ delay: 0 });
    await service.updateAddress({
      housePlotNumber: null,
      roadNumber: null,
      area: "Mirpur",
      city: "Dhaka",
      postalCode: null,
      geoPoint: null,
    });
    expect((await service.getProfile()).address).not.toBeNull();

    const removed = await service.removeAddress();
    expect(removed.address).toBeNull();
    expect((await service.getProfile()).address).toBeNull();
  });

  it("verifies the phone only with the expected code", async () => {
    const service = createMockProfileService({ delay: 0 });
    await service.requestPhoneCode();

    await expect(service.verifyPhoneCode("000000")).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_CODE",
    });

    const verified = await service.verifyPhoneCode(validCode);
    expect(verified.phone.verified).toBe(true);
    expect((await service.getProfile()).phone.verified).toBe(true);
  });

  it("verifies the email only with the issued token", async () => {
    const service = createMockProfileService({ delay: 0 });
    const { token } = await service.requestEmailLink();

    await expect(service.confirmEmailLink("not-the-token")).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_LINK",
    });

    const verified = await service.confirmEmailLink(token);
    expect(verified.email.verified).toBe(true);
    expect((await service.getProfile()).email.verified).toBe(true);
  });

  it("rejects every unavailable production operation", async () => {
    const service = createUnavailableProfileService();

    const operations = [
      service.getProfile(),
      service.updateFullName("Nadia Rahman"),
      service.updateAvatar("data:image/png;base64,AAAA"),
      service.removeAvatar(),
      service.updateEmail("updated@example.com"),
      service.updatePhone("01712345678"),
      service.updateAddress({
        housePlotNumber: null,
        roadNumber: null,
        area: "Mirpur",
        city: "Dhaka",
        postalCode: null,
        geoPoint: null,
      }),
      service.removeAddress(),
      service.requestPhoneCode(),
      service.verifyPhoneCode(validCode),
      service.requestEmailLink(),
      service.confirmEmailLink("token"),
    ];

    await Promise.all(
      operations.map((operation) =>
        expect(operation).rejects.toMatchObject({ code: "PROFILE_UNAVAILABLE" }),
      ),
    );
  });
});

describe("profile schemas", () => {
  it("requires a full name and a minimum length", () => {
    expect(fullNameSchema.safeParse({ fullName: "" }).error?.issues[0]?.message).toBe(
      "nameRequired",
    );
    expect(fullNameSchema.safeParse({ fullName: "A" }).error?.issues[0]?.message).toBe(
      "nameTooShort",
    );
    expect(fullNameSchema.safeParse({ fullName: "  Ali  " }).success).toBe(true);
  });

  it("accepts only a six-digit numeric code", () => {
    expect(phoneCodeSchema.safeParse({ code: "123456" }).success).toBe(true);
    expect(phoneCodeSchema.safeParse({ code: "12345" }).error?.issues[0]?.message).toBe(
      "invalidOtp",
    );
    expect(phoneCodeSchema.safeParse({ code: "12345a" }).error?.issues[0]?.message).toBe(
      "invalidOtp",
    );
  });

  it("trims and validates a new email address", () => {
    const valid = emailContactSchema.safeParse({ email: "  person@example.com  " });
    expect(valid.success).toBe(true);
    expect(valid.data?.email).toBe("person@example.com");
    expect(emailContactSchema.safeParse({ email: "not-an-email" }).error?.issues[0]?.message).toBe(
      "invalidEmail",
    );
  });

  it("normalises and validates a new Bangladeshi phone number", () => {
    const valid = phoneContactSchema.safeParse({ phone: "+880 1712-345678" });
    expect(valid.success).toBe(true);
    expect(valid.data?.phone).toBe("01712345678");
    expect(phoneContactSchema.safeParse({ phone: "12345" }).error?.issues[0]?.message).toBe(
      "invalidPhone",
    );
  });
});

describe("profile address schema", () => {
  const base = {
    housePlotNumber: "",
    roadNumber: "",
    area: "Dhanmondi",
    city: "Dhaka",
    postalCode: "",
    geoPoint: null,
  };

  it("requires an area and a city", () => {
    expect(profileAddressSchema.safeParse({ ...base, area: "" }).error?.issues[0]?.message).toBe(
      "areaRequired",
    );
    expect(profileAddressSchema.safeParse({ ...base, area: "A" }).error?.issues[0]?.message).toBe(
      "areaTooShort",
    );
    expect(profileAddressSchema.safeParse({ ...base, city: "" }).error?.issues[0]?.message).toBe(
      "cityRequired",
    );
  });

  it("caps optional fields and reports fieldTooLong", () => {
    const result = profileAddressSchema.safeParse({ ...base, housePlotNumber: "x".repeat(81) });
    expect(result.error?.issues[0]?.message).toBe("fieldTooLong");
  });

  it("accepts a valid geo point and rejects out-of-range coordinates", () => {
    expect(
      profileAddressSchema.safeParse({
        ...base,
        geoPoint: { latitude: 23.75, longitude: 90.39, address: null, placeId: null },
      }).success,
    ).toBe(true);

    expect(
      profileAddressSchema.safeParse({
        ...base,
        geoPoint: { latitude: 200, longitude: 90.39, address: null, placeId: null },
      }).success,
    ).toBe(false);
  });

  it("normalises blanks to null, trims required fields, and keeps the geo point", () => {
    const geoPoint = { latitude: 23.75, longitude: 90.39, address: "Dhanmondi", placeId: "p1" };
    const normalized = normalizeProfileAddress({
      housePlotNumber: "  ",
      roadNumber: " 5 ",
      area: "  Dhanmondi  ",
      city: " Dhaka ",
      postalCode: "",
      geoPoint,
    });

    expect(normalized).toEqual({
      housePlotNumber: null,
      roadNumber: "5",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: null,
      geoPoint,
    });
  });
});

describe("validateAvatarFile", () => {
  function createFile(type: string, sizeBytes: number): File {
    const file = new File(["x"], "avatar", { type });
    Object.defineProperty(file, "size", { value: sizeBytes });
    return file;
  }

  it("accepts supported image types within the size limit", () => {
    expect(validateAvatarFile(createFile("image/png", 1024))).toBeNull();
    expect(validateAvatarFile(createFile("image/jpeg", 1024))).toBeNull();
    expect(validateAvatarFile(createFile("image/webp", 1024))).toBeNull();
  });

  it("rejects unsupported types", () => {
    expect(validateAvatarFile(createFile("image/gif", 1024))).toBe("avatarType");
    expect(validateAvatarFile(createFile("application/pdf", 1024))).toBe("avatarType");
  });

  it("rejects files over the size limit", () => {
    expect(validateAvatarFile(createFile("image/png", 3 * 1024 * 1024))).toBe("avatarSize");
  });
});
