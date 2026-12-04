import { describe, expect, it } from "vitest";
import { BookingQueue } from "../src/dsa/bookingQueue";
import { dijkstra } from "../src/dsa/dijkstra";
import { Graph } from "../src/dsa/graph";
import { IntervalIndex } from "../src/dsa/intervalIndex";
import { MaxHeap } from "../src/dsa/maxHeap";
import { rankingEngine } from "../src/dsa/rankingEngine";
import { Trie } from "../src/dsa/trie";

describe("data structures", () => {
  it("extracts max-heap values in descending order", () => {
    const heap = new MaxHeap();
    [3, 10, 4, 1].forEach((value) => heap.insert(value));
    expect([heap.extractMax(), heap.extractMax(), heap.extractMax(), heap.extractMax()]).toEqual([
      10, 4, 3, 1,
    ]);
    expect(heap.extractMax()).toBeUndefined();
  });

  it("returns shortest paths and leaves unreachable vertices infinite", () => {
    const graph = new Graph();
    graph.addEdge("farm", "market", 4);
    graph.addEdge("farm", "mill", 2);
    graph.addEdge("mill", "market", 1);
    graph.addVertex("remote");

    expect([...dijkstra(graph, "farm")]).toEqual([
      ["farm", 0],
      ["market", 3],
      ["mill", 2],
      ["remote", Infinity],
    ]);
  });

  it("processes queued bookings in FIFO order", () => {
    const queue = new BookingQueue<string>();
    queue.enqueue("first");
    queue.enqueue("second");
    expect(queue.dequeue()).toBe("first");
    expect(queue.dequeue()).toBe("second");
    expect(queue.dequeue()).toBeUndefined();
  });

  it("finds overlapping half-open intervals", () => {
    const index = new IntervalIndex<{ start: number; end: number; id: string }>();
    index.insert({ start: 10, end: 20, id: "existing" });
    expect(index.findOverlaps(20, 30)).toEqual([]);
    expect(index.findOverlaps(19, 21).map(({ id }) => id)).toEqual(["existing"]);
  });

  it("returns case-insensitive autocomplete matches", () => {
    const trie = new Trie();
    trie.insert("Tractor");
    trie.insert("Trailer");
    expect(trie.search("tr")).toEqual(["Tractor", "Trailer"]);
    expect(trie.search("pl")).toEqual([]);
  });

  it("ranks by affordability, distance, and rating", () => {
    const affordable = { price: 10, distanceKm: 20, rating: 4 };
    const premium = { price: 100, distanceKm: 2, rating: 5 };
    expect(
      rankingEngine.rank([premium, affordable], { price: 1, distance: 0, rating: 0 })[0],
    ).toBe(affordable);
    expect(() =>
      rankingEngine.rank([affordable], { price: 0, distance: 0, rating: 0 }),
    ).toThrow(RangeError);
  });
});
