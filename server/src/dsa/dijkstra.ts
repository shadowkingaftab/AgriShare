import { Graph } from "./graph";

export const dijkstra = (graph: Graph, source: string): Map<string, number> => {
  const vertices = graph.vertices;
  if (!vertices.includes(source)) {
    throw new Error(`Unknown source vertex: ${source}`);
  }

  const distances = new Map<string, number>(
    vertices.map((vertex) => [vertex, Infinity]),
  );
  const queue: { vertex: string; distance: number }[] = [];
  const enqueue = (item: { vertex: string; distance: number }) => {
    queue.push(item);
    let index = queue.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (queue[parent].distance <= item.distance) break;
      queue[index] = queue[parent];
      index = parent;
    }
    queue[index] = item;
  };
  const dequeue = () => {
    const minimum = queue[0];
    const last = queue.pop()!;
    if (queue.length) {
      queue[0] = last;
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < queue.length && queue[left].distance < queue[smallest].distance) {
          smallest = left;
        }
        if (right < queue.length && queue[right].distance < queue[smallest].distance) {
          smallest = right;
        }
        if (smallest === index) break;
        [queue[index], queue[smallest]] = [queue[smallest], queue[index]];
        index = smallest;
      }
    }
    return minimum;
  };

  distances.set(source, 0);
  enqueue({ vertex: source, distance: 0 });

  while (queue.length) {
    const { vertex, distance } = dequeue();
    if (distance > distances.get(vertex)!) continue;

    for (const edge of graph.getNeighbors(vertex)) {
      const nextDistance = distance + edge.weight;
      if (nextDistance < distances.get(edge.vertex)!) {
        distances.set(edge.vertex, nextDistance);
        enqueue({ vertex: edge.vertex, distance: nextDistance });
      }
    }
  }

  return distances;
};