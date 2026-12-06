import './style.css';
import { map } from './map.js';
import { loadTrailsWithAltitudes } from './trails.js';
import { Graph } from './Graph.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});

async function testGraph() {
  const start = performance.now();
  const trails = await loadTrailsWithAltitudes({ xMin: 2597000, yMin: 1197000, xMax: 2603000, yMax: 1203000 });
  console.log('Chemins :', trails.length, '- Requêtes :', 2 + trails.length, '- Temps :', (performance.now() - start) / 1000, 's');
  const graph = new Graph(trails);
  console.log('Nœuds :', graph.nodes.length);
  const counts = [0, 0, 0, 0, 0];
  for (const node of graph.nodes) {
    counts[node.edges.length] = counts[node.edges.length] + 1;
  }
  console.log('Nœuds avec 1, 2, 3 et 4 chemins :', counts[1], counts[2], counts[3], counts[4]);
  let totalLength = 0;
  for (const trail of trails) {
    totalLength = totalLength + trail.length;
  }
  console.log('Longueur totale :', totalLength / 1000, 'km');
  const trail = trails.find((t) => t.id === 3795606);
  const node = graph.getNodeAt(trail.vertices[0].e, trail.vertices[0].n);
  const edge = node.edges.find((e) => e.trailId === 3795606);
  console.log('Chemin 3795606 :', edge.length, 'm -', edge.duration, 'min - montée', edge.ascent, 'm');
  console.log('Dans l\'autre sens :', edge.reverse.length, 'm -', edge.reverse.duration, 'min - montée', edge.reverse.ascent, 'm');
}

testGraph();