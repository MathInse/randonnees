import './style.css';
import { map, clearDrawing, drawRectangle, drawLine, drawPoint, zoomToArea } from './map.js';
import { loadTrailsWithAltitudes } from './trails.js';
import { Graph } from './Graph.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});

function nodeColor(node) {
  if (node.edges.length === 1) {
    return 'red';
  }
  if (node.edges.length === 2) {
    return 'orange';
  }
  return 'green';
}

async function drawGraph() {
  const area = { xMin: 2597000, yMin: 1197000, xMax: 2603000, yMax: 1203000 };
  clearDrawing();
  zoomToArea(area);
  drawRectangle(area);
  const trails = await loadTrailsWithAltitudes(area);
  const graph = new Graph(trails);
  for (const trail of trails) {
    drawLine(trail.vertices.map((vertex) => [vertex.e, vertex.n]), 'purple', 2);
  }
  for (const node of graph.nodes) {
    drawPoint([node.e, node.n], nodeColor(node), 5);
  }
}

drawGraph();