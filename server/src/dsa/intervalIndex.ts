export interface Interval {
  start: number;
  end: number;
}

export class IntervalIndex<T extends Interval = Interval> {
  private intervals: T[] = [];

  insert(interval: T): void {
    if (
      !Number.isFinite(interval.start) ||
      !Number.isFinite(interval.end) ||
      interval.start >= interval.end
    ) {
      throw new RangeError("Interval must have finite bounds with start < end");
    }
    let low = 0;
    let high = this.intervals.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (this.intervals[middle].start < interval.start) low = middle + 1;
      else high = middle;
    }
    this.intervals.splice(low, 0, interval);
  }

  findOverlaps(start: number, end: number): T[] {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
      throw new RangeError("Query interval must have finite bounds with start < end");
    }
    const overlaps: T[] = [];
    for (const interval of this.intervals) {
      if (interval.start >= end) break;
      if (interval.end > start) overlaps.push(interval);
    }
    return overlaps;
  }

  clear(): void {
    this.intervals = [];
  }
}