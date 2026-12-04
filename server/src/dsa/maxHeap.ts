/**
 * Max Heap data structure.
 * Time complexity: O(log n) for insert, extractMax
 * Space complexity: O(n) for storage
 */
export class MaxHeap {
  private heap: number[];

  constructor() {
    this.heap = [];
  }

  insert(value: number): void {
    if (!Number.isFinite(value)) {
      throw new TypeError("Heap values must be finite numbers");
    }
    this.heap.push(value);
    let index = this.heap.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.heap[parent] >= value) break;
      this.heap[index] = this.heap[parent];
      index = parent;
    }
    this.heap[index] = value;
  }

  extractMax(): number | undefined {
    if (!this.heap.length) return undefined;
    const maximum = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length) {
      this.heap[0] = last;
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        let largest = index;
        if (left < this.heap.length && this.heap[left] > this.heap[largest]) {
          largest = left;
        }
        if (right < this.heap.length && this.heap[right] > this.heap[largest]) {
          largest = right;
        }
        if (largest === index) break;
        this.heap[index] = this.heap[largest];
        index = largest;
      }
      this.heap[index] = last;
    }
    return maximum;
  }

  peek(): number | undefined {
    return this.heap[0];
  }

  get size(): number {
    return this.heap.length;
  }
}