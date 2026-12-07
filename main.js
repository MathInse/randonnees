import './style.css';
import { map, clearDrawing, drawRectangle, drawLine, drawPoint } from './map.js';
import { loadTrailsWithAltitudes } from './trails.js';
import { Graph } from './Graph.js';
import { findLoop, findLoopWithoutReuse, isValidLoop } from './loops.js';
import { resetRequestCount, getRequestCount } from './requests.js';

const AREA_HALF_SIZE = 3000;
const MAX_START_DISTANCE = 100;

const coordinatesElement = document.getElementById('coordinates');
const durationElement = document.getElementById('duration');
const noReuseElement = document.getElementById('noReuse');
const criterionElement = document.getElementById('criterion');
const computeButton = document.getElementById('compute');
const statusElement = document.getElementById('status');
const summaryElement = document.getElementById('summary');

let loading = false;
let area = null;
let start = null;

function showLoop() {
  const hours = Number(durationElement.value);
  if (Number.isNaN(hours) || hours <= 0) {
    summaryElement.textContent = 'Durée invalide.';
    return;
  }
  const maxDuration = hours * 60;
  const noReuse = noReuseElement.checked;
  const criterion = criterionElement.value;
  const computeStart = performance.now();
  const result = noReuse ? findLoopWithoutReuse(start, maxDuration, criterion) : findLoop(start, maxDuration, criterion);
  const computeTime = performance.now() - computeStart;
  const loop = result.loop;
  console.log('Calcul : critère ' + criterion + ', ' + (noReuse ? 'sans' : 'avec') + ' réutilisation, ' + hours + ' h max'
    + ' → ' + loop.duration + ' min, ' + (loop.length / 1000).toFixed(2) + ' km, ' + Math.round(loop.ascent) + ' m'
    + ' (' + computeTime.toFixed(1) + ' ms)' + (result.complete ? '' : ' [recherche arrêtée]'));
  clearDrawing();
  drawRectangle(area);
  if (!isValidLoop(loop, start, maxDuration, noReuse)) {
    summaryElement.textContent = 'Erreur : la boucle calculée n\'est pas valide.';
  } else if (loop.edges.length === 0) {
    summaryElement.textContent = 'Aucune boucle trouvée en ' + hours + ' h.';
  } else {
    for (const edge of loop.edges) {
      drawLine(edge.vertices.map((vertex) => [vertex.e, vertex.n]), 'purple', 4);
    }
    summaryElement.textContent = 'Durée : ' + Math.floor(loop.duration / 60) + ' h ' + (loop.duration % 60) + ' min'
      + '\nLongueur : ' + (loop.length / 1000).toFixed(2) + ' km'
      + '\nMontée : ' + Math.round(loop.ascent) + ' m'
      + '\nChemins différents : ' + loop.trailCount;
  }
  if (!result.complete) {
    summaryElement.textContent = summaryElement.textContent + '\nRecherche arrêtée car trop longue : ce n\'est peut-être pas la meilleure boucle.';
  }
  drawPoint([start.e, start.n], 'red', 7);
}

async function loadAround(e, n) {
  loading = true;
  start = null;
  area = { xMin: e - AREA_HALF_SIZE, yMin: n - AREA_HALF_SIZE, xMax: e + AREA_HALF_SIZE, yMax: n + AREA_HALF_SIZE };
  clearDrawing();
  drawRectangle(area);
  summaryElement.textContent = '';
  statusElement.textContent = 'Chargement des chemins et des altitudes…';
  try {
    resetRequestCount();
    const loadStart = performance.now();
    const trails = await loadTrailsWithAltitudes(area);
    const loadTime = (performance.now() - loadStart) / 1000;
    console.log('Chargement : ' + getRequestCount() + ' requêtes en ' + loadTime.toFixed(2) + ' s');
    const graph = new Graph(trails);
    statusElement.textContent = trails.length + ' chemins chargés (' + graph.nodes.length + ' nœuds).';
    const node = graph.getNearestNode(e, n);
    if (node === null || Math.hypot(node.e - e, node.n - n) > MAX_START_DISTANCE) {
      summaryElement.textContent = 'Aucun croisement à moins de ' + MAX_START_DISTANCE + ' m : cliquez sur un croisement de chemins.';
    } else {
      start = node;
      showLoop();
    }
  } catch (error) {
    statusElement.textContent = 'Erreur : ' + error.message;
  }
  loading = false;
}

function recompute() {
  if (!loading && start !== null) {
    showLoop();
  }
}

map.on('click', (event) => {
  if (loading) {
    return;
  }
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
  loadAround(event.coordinate[0], event.coordinate[1]);
});

computeButton.addEventListener('click', recompute);
noReuseElement.addEventListener('change', recompute);
criterionElement.addEventListener('change', recompute);