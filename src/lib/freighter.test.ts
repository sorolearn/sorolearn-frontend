import { beforeEach, describe, expect, it, vi } from "vitest";

const freighter = vi.hoisted(() => ({ isConnected: vi.fn(), requestAccess: vi.fn() }));
vi.mock("@stellar/freighter-api", () => freighter);

import { connectFreighter, FreighterNotAvailableError } from "./freighter";

const address = "GC3RLT4NG5FFNGHJO64FTQ3NF62FPIKHBSBTRLAJOSASAKBYZHWKIM5Z";

beforeEach(() => {
  freighter.isConnected.mockReset();
  freighter.requestAccess.mockReset();
});

describe("connectFreighter", () => {
  it("returns the address Freighter grants access to", async () => {
    freighter.isConnected.mockResolvedValue({ isConnected: true });
    freighter.requestAccess.mockResolvedValue({ address });

    await expect(connectFreighter()).resolves.toBe(address);
  });

  it("throws FreighterNotAvailableError, without prompting, when the extension is missing", async () => {
    freighter.isConnected.mockResolvedValue({ isConnected: false });

    await expect(connectFreighter()).rejects.toBeInstanceOf(FreighterNotAvailableError);
    expect(freighter.requestAccess).not.toHaveBeenCalled();
  });

  it("surfaces Freighter's error, such as the user declining access", async () => {
    freighter.isConnected.mockResolvedValue({ isConnected: true });
    freighter.requestAccess.mockResolvedValue({ error: "User declined access" });

    const err = await connectFreighter().catch((e: unknown) => e);

    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(FreighterNotAvailableError);
    expect((err as Error).message).toBe("User declined access");
  });

  it("fails when Freighter returns neither an address nor an error", async () => {
    freighter.isConnected.mockResolvedValue({ isConnected: true });
    freighter.requestAccess.mockResolvedValue({ address: "" });

    await expect(connectFreighter()).rejects.toThrow("Freighter did not return an address");
  });
});
