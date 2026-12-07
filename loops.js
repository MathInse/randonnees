import { Loop } from './Loop.js';

function findFastestPaths(start, maxDuration, forbiddenTrails) {
  const durations = new Map();
  const previousEdges = new Map();
  const visited = new Set();
  durations.set(start, 0);
  let current = start;
  while (current !== null) {
    visited.add(current);
    for (const edge of current.edges) {
      const duration = durations.get(current) + edge.duration;
      if (!forbiddenTrails.has(edge.trailId) && duration <= maxDuration && (!durations.has(edge.to) || duration < durations.get(edge.to))) {
        durations.set(edge.to, duration);
        previousEdges.set(edge.to, edge);
      }
    }
    current = null;
    for (const [node, duration] of durations) {
      if (!visited.has(node) && (current === null || duration < durations.get(current))) {
        current = node;
      }
    }
  }
  return previousEdges;
}

function pathTo(previousEdges, start, node) {
  const path = [];
  while (node !== start) {
    const edge = previousEdges.get(node);
    path.unshift(edge);
    node = edge.from;
  }
  return path;
}

export function findLoop(start, maxDuration, criterion) {
  const previousEdges = findFastestPaths(start, maxDuration / 2, new Set());
  let bestLoop = new Loop([]);
  for (const node of previousEdges.keys()) {
    const path = pathTo(previousEdges, start, node);
    const returnPath = path.map((edge) => edge.reverse).reverse();
    const loop = new Loop(path.concat(returnPath));
    if (loop[criterion] > bestLoop[criterion]) {
      bestLoop = loop;
    }
  }
  return bestLoop;
}

export function findLoopWithoutReuse(start, maxDuration, criterion) {
  const previousEdges = findFastestPaths(start, maxDuration, new Set());
  let bestLoop = new Loop([]);
  for (const node of previousEdges.keys()) {
    const path = pathTo(previousEdges, start, node);
    const remainingDuration = maxDuration - new Loop(path).duration;
    const usedTrails = new Set(path.map((edge) => edge.trailId));
    const returnEdges = findFastestPaths(node, remainingDuration, usedTrails);
    if (returnEdges.has(start)) {
      const loop = new Loop(path.concat(pathTo(returnEdges, node, start)));
      if (loop[criterion] > bestLoop[criterion]) {
        bestLoop = loop;
      }
    }
  }
  return bestLoop;
}

export function isValidLoop(loop, start, maxDuration, noReuse) {
  const edges = loop.edges;
  if (edges.length === 0) {
    return true;
  }
  if (edges[0].from !== start || edges[edges.length - 1].to !== start) {
    return false;
  }
  for (let i = 1; i < edges.length; i++) {
    if (edges[i].from !== edges[i - 1].to) {
      return false;
    }
  }
  if (noReuse && loop.trailCount !== edges.length) {
    return false;
  }
  return loop.duration <= maxDuration;
}