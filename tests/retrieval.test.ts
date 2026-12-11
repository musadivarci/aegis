import { describe, expect, it, vi } from "vitest";
import { RetrievalService } from "../lib/retrieval";

describe("RetrievalService", () => {
  it("does not embed or query the repository for blank input", async () => {
    const embed = vi.fn(async () => [1, 0]);
    const matchByEmbedding = vi.fn(async () => []);
    const service = new RetrievalService({ embed }, { matchByEmbedding });

    await expect(service.retrieve({ text: "   " })).resolves.toEqual([]);
    expect(embed).not.toHaveBeenCalled();
    expect(matchByEmbedding).not.toHaveBeenCalled();
  });

  it("embeds trimmed text and applies default retrieval options", async () => {
    const embedding = [0.6, 0.8];
    const records = [{ id: "memory-1", title: "Aegis", content: "Knowledge", kind: "note" as const, similarity: 0.9 }];
    const embed = vi.fn(async () => embedding);
    const matchByEmbedding = vi.fn(async () => records);
    const service = new RetrievalService({ embed }, { matchByEmbedding });

    await expect(service.retrieve({ text: "  Aegis  " })).resolves.toEqual(records);
    expect(embed).toHaveBeenCalledWith("Aegis");
    expect(matchByEmbedding).toHaveBeenCalledWith(embedding, { limit: 8, threshold: 0.72 });
  });

  it("passes caller-supplied limit and threshold to the repository", async () => {
    const matchByEmbedding = vi.fn(async () => []);
    const service = new RetrievalService(
      { embed: async () => [1, 0] },
      { matchByEmbedding },
    );

    await service.retrieve({ text: "query", limit: 3, threshold: 0.4 });
    expect(matchByEmbedding).toHaveBeenCalledWith([1, 0], { limit: 3, threshold: 0.4 });
  });
});
