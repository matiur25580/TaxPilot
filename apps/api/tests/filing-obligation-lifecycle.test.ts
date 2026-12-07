import { describe, expect, it } from "vitest";
import { canTransitionFilingObligationStatus, filingObligationUpdateFilter } from "../src/domain/filing-obligation-lifecycle.js";

describe("filing obligation lifecycle", () => {
  it("allows the intended forward workflow", () => {
    expect(canTransitionFilingObligationStatus("planned", "in_progress")).toBe(true);
    expect(canTransitionFilingObligationStatus("in_progress", "ready")).toBe(true);
    expect(canTransitionFilingObligationStatus("ready", "submitted")).toBe(true);
  });

  it("allows a ready obligation to return for further work", () => {
    expect(canTransitionFilingObligationStatus("ready", "in_progress")).toBe(true);
  });

  it("allows authorized workflow closure through waiver", () => {
    for (const status of ["planned", "in_progress", "ready"] as const) {
      expect(canTransitionFilingObligationStatus(status, "waived")).toBe(true);
    }
  });

  it("keeps submitted and waived obligations terminal", () => {
    for (const status of ["planned", "in_progress", "ready", "waived"] as const) {
      expect(canTransitionFilingObligationStatus("submitted", status)).toBe(false);
    }
    for (const status of ["planned", "in_progress", "ready", "submitted"] as const) {
      expect(canTransitionFilingObligationStatus("waived", status)).toBe(false);
    }
  });

  it("allows metadata updates without changing the lifecycle state", () => {
    for (const status of ["planned", "in_progress", "ready", "submitted", "waived"] as const) {
      expect(canTransitionFilingObligationStatus(status, status)).toBe(true);
    }
  });
});


describe("filing obligation atomic update guard", () => {
  it("scopes the update by obligation, organization and previously observed status", () => {
    expect(filingObligationUpdateFilter("obligation-1", "tenant-1", "ready")).toEqual({
      _id: "obligation-1",
      organizationId: "tenant-1",
      status: "ready"
    });
  });

  it("uses the observed status as a compare-and-set guard for terminal states too", () => {
    expect(filingObligationUpdateFilter("obligation-2", "tenant-2", "submitted").status).toBe("submitted");
    expect(filingObligationUpdateFilter("obligation-3", "tenant-2", "waived").status).toBe("waived");
  });
});
