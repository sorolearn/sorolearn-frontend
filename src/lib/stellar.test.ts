import { afterEach, describe, expect, it, vi } from "vitest";
import { CertificateAlreadyMintedError, hasCertificate, mintCertificate } from "./stellar";

const learner = "GC3RLT4NG5FFNGHJO64FTQ3NF62FPIKHBSBTRLAJOSASAKBYZHWKIM5Z";

function respond(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? "not json" : JSON.stringify(body), { status })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mintCertificate", () => {
  it("posts the learner and course to the backend and returns the tx hash", async () => {
    const fetchMock = respond(200, { txHash: "abc123" });

    await expect(mintCertificate({ recipient: learner, courseSlug: "beginner" })).resolves.toBe("abc123");

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:4000/api/certificate/mint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ learner, course: "beginner" }),
    });
  });

  it("throws CertificateAlreadyMintedError on 409", async () => {
    respond(409, { error: "Certificate already minted" });

    await expect(mintCertificate({ recipient: learner, courseSlug: "beginner" })).rejects.toBeInstanceOf(
      CertificateAlreadyMintedError
    );
  });

  it("surfaces the backend's error message", async () => {
    respond(429, { error: "Too many mint requests. Try again later." });

    await expect(mintCertificate({ recipient: learner, courseSlug: "beginner" })).rejects.toThrow(
      "Too many mint requests. Try again later."
    );
  });

  it("falls back to a generic message when the error body isn't JSON", async () => {
    respond(502);

    await expect(mintCertificate({ recipient: learner, courseSlug: "beginner" })).rejects.toThrow(
      "Failed to mint certificate"
    );
  });
});

describe("hasCertificate", () => {
  it("encodes the query and returns the backend's answer", async () => {
    const fetchMock = respond(200, { hasCertificate: true });

    await expect(hasCertificate(learner, "a b")).resolves.toBe(true);

    expect(fetchMock).toHaveBeenCalledWith(
      `http://localhost:4000/api/certificate/status?learner=${learner}&course=a%20b`
    );
  });

  it("treats a failed status check as no certificate", async () => {
    respond(500, { error: "Status check failed" });

    await expect(hasCertificate(learner, "beginner")).resolves.toBe(false);
  });

  it("treats a malformed response as no certificate", async () => {
    respond(200);

    await expect(hasCertificate(learner, "beginner")).resolves.toBe(false);
  });
});
