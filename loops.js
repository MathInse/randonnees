import { Loop } from './Loop.js';

const TIME_LIMIT = 2000;

function findFastestDurations(start) {
  const durations = new Map();
  const visited = new Set();
  durations.set(start, 0);
  let current = start;
  while (current !== null) {
    visited.add(current);
    for (const edge of current.edges) {
      const duration = durations.get(current) + edge.duration;
      if (!durations.has(edge.to) || duration < durations.get(edge.to)) {
        durations.set(edge.to, duration);
      }
    }
    current = null;
    for (const [node, duration] of durations) {
      if (!visited.has(node) && (current === null || duration < durations.get(current))) {
        current = node;
      }
    }
  }
  return durations;
}

export function findLoop(start, maxDuration, criterion) {
  const bestValues = [];
  const previousSteps = [];
  for (let minute = 0; minute <= maxDuration; minute++) {
    bestValues.push(new Map());
    previousSteps.push(new Map());
  }
  bestValues[0].set(start, 0);
  for (let minute = 0; minute <= maxDuration; minute++) {
    for (const [node, value] of bestValues[minute]) {
      for (const edge of node.edges) {
        const arrival = minute + edge.duration;
        const newValue = value + edge[criterion];
        if (arrival <= maxDuration && (!bestValues[arrival].has(edge.to) || newValue > bestValues[arrival].get(edge.to))) {
          bestValues[arrival].set(edge.to, newValue);
          previousSteps[arrival].set(edge.to, { edge: edge, minute: minute });
        }
      }
    }
  }
  let bestMinute = 0;
  for (let minute = 1; minute <= maxDuration; minute++) {
    if (bestValues[minute].has(start) && (bestMinute === 0 || bestValues[minute].get(start) > bestValues[bestMinute].get(start))) {
      bestMinute = minute;
    }
  }
  const edges = [];
  let node = start;
  let minute = bestMinute;
  while (minute > 0) {
    const step = previousSteps[minute].get(node);
    edges.unshift(step.edge);
    node = step.edge.from;
    minute = step.minute;
  }
  return { loop: new Loop(edges), complete: true };
}

export function findLoopWithoutReuse(start, maxDuration, criterion) {
  const returnDurations = findFastestDurations(start);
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