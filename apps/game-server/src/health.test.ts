import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { createGameServer } from "./index";

describe("Phase 13H — Production /health endpoint & Origin enforcement", () => {
  const PORT = 4118;
  let server: ReturnType<typeof createGameServer>;

  beforeAll(() => {
    server = createGameServer(PORT);
  });

  afterAll(async () => {
    await server.close();
  });

  it("returns ready status on GET /health without exposing secrets", async () => {
    const res = await fetch(`http://localhost:${PORT}/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.ok).toBe(true);
    expect(body.status).toBe("ready");
    expect(body.protocolVersion).toBe("13h");
    expect(body.databaseUrl).toBeUndefined();
    expect(body.authSecret).toBeUndefined();
  });

  it("accepts GitHub Pages origin and rejects unauthorized browser origins", async () => {
    const okWs = new WebSocket(`ws://localhost:${PORT}`, {
      origin: "https://sarveshmsm15.github.io",
    });
    await new Promise<void>((resolve, reject) => {
      okWs.once("open", () => resolve());
      okWs.once("error", reject);
    });
    okWs.terminate();

    const blocked = await new Promise<boolean>((resolve) => {
      const badWs = new WebSocket(`ws://localhost:${PORT}`, {
        origin: "https://evil.example.com",
      });
      badWs.once("open", () => {
        badWs.terminate();
        resolve(false);
      });
      badWs.once("error", () => resolve(true));
    });
    expect(blocked).toBe(true);
  });
});
