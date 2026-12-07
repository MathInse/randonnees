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

const TIME_LIMIT = 2000;

function findReturnDurations(start) {
  const previousEdges = findFastestPaths(start, Infinity, new Set());
  const returnDurations = new Map();
  returnDurations.set(start, 0);
  for (const node of previousEdges.keys()) {
    returnDurations.set(node, new Loop(pathTo(previousEdges, start, node)).duration);
  }
  return returnDurations;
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
  return { loop: bestLoop, complete: true };
}

export function findLoopWithoutReuse(start, maxDuration, criterion) {
  const returnDurations = findReturnDurations(start);
  const path = [];
  const usedTrails = new Set();
  const startTime = performance.now();
  let bestLoop = new Loop([]);
  let complete = true;

  function explore(node, duration) {
    if (performance.now() - startTime > TIME_LIMIT) {
      complete = false;
      return;
    }
    for (const edge of node.edges) {
      const newDuration = duration + edge.duration;
      if (!usedTrails.has(edge.trailId) && newDuration + returnDurations.get(edge.to) <= maxDuration) {
        path.push(edge);
        usedTrails.add(edge.trailId);
        if (edge.to === start) {
          const loop = new Loop(path);
          if (loop[criterion] > bestLoop[criterion]) {
            bestLoop = loop;
          }
        }
        explore(edge.to, newDuration);
        path.pop();
        usedTrails.delete(edge.trailId);
      }
    }
  }

  explore(start, 0);
  return { loop: bestLoop, complete: complete };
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