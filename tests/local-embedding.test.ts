import { describe, expect, it } from "vitest";
import { LocalEmbeddingProvider } from "../lib/local-embedding";

describe("LocalEmbeddingProvider", () => {
  it("returns a deterministic normalized vector", async () => {
    const provider = new LocalEmbeddingProvider();

    const first = await provider.embed("Aegis knowledge retrieval");
    const second = await provider.embed("Aegis knowledge retrieval");
    const magnitude = Math.sqrt(first.reduce((sum, value) => sum + value * value, 0));

    expect(first).toHaveLength(1536);
    expect(first).toEqual(second);
    expect(magnitude).toBeCloseTo(1, 10);
  });

  it("normalizes case and punctuation consistently", async () => {
    const provider = new LocalEmbeddingProvider();

    await expect(provider.embed("Hello, WORLD!")).resolves.toEqual(
      await provider.embed("hello world"),
    );
  });

  it("returns a zero vector for text without usable tokens", async () => {
    const vector = await new LocalEmbeddingProvider().embed("! a ?");

    expect(vector).toHaveLength(1536);
    expect(vector.every((value) => value === 0)).toBe(true);
  });
});
