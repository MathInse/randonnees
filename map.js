import {Map, View} from 'ol';
import TileLayer from 'ol/layer/Tile';
import XYZ from 'ol/source/XYZ.js';
import proj4 from 'proj4';
import { register } from 'ol/proj/proj4.js';
import { get as getProjection } from 'ol/proj.js';
import TileGrid from 'ol/tilegrid/TileGrid.js';
import VectorLayer from 'ol/layer/Vector.js';
import VectorSource from 'ol/source/Vector.js';
import Feature from 'ol/Feature.js';
import LineString from 'ol/geom/LineString.js';
import Point from 'ol/geom/Point.js';
import { fromExtent } from 'ol/geom/Polygon.js';
import { Style, Stroke, Fill, Circle as CircleStyle } from 'ol/style.js';

proj4.defs(
  'EPSG:2056',
  '+proj=somerc +lat_0=46.95240555555556 +lon_0=7.439583333333333 +k_0=1 +x_0=2600000' +
  ' +y_0=1200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs'
);
register(proj4);
getProjection('EPSG:2056').setExtent([2420000, 1030000, 2900000, 1350000]);
const resolutions = [4000, 3750, 3500, 3250, 3000, 2750, 2500, 2250, 2000, 1750, 1500, 1250, 1000, 750, 650,
  500, 250, 100, 50, 20, 10, 5, 2.5, 2, 1.5, 1, 0.5, 0.25, 0.1];
function createTileGrid(maxLevel) {
  return new TileGrid({
    origin: [2420000, 1350000],
    resolutions: resolutions.slice(0, maxLevel + 1)
  });
}

const drawingSource = new VectorSource();

export const map = new Map({
  target: 'map',
  layers: [
    new TileLayer({
      source: new XYZ({
        url: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/2056/{z}/{x}/{y}.jpeg',
        projection: 'EPSG:2056',
        tileGrid: createTileGrid(27),
        attributions: '© swisstopo'
      })
    }),
    new TileLayer({
      source: new XYZ({
        url: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-wanderwege/default/current/2056/{z}/{x}/{y}.png',
        projection: 'EPSG:2056',
        tileGrid: createTileGrid(26)
      })
    }),
    new VectorLayer({
      source: drawingSource
    })
  ],
  view: new View({
    projection: 'EPSG:2056',
    resolutions: resolutions,
    center: [2600000, 1180000],
    zoom: 15
  })
});

export function clearDrawing() {
  drawingSource.clear();
}

export function drawRectangle(area) {
  const feature = new Feature(fromExtent([area.xMin, area.yMin, area.xMax, area.yMax]));
  feature.setStyle(new Style({
    stroke: new Stroke({ color: 'black', width: 2 })
  }));
  drawingSource.addFeature(feature);
}

export function drawLine(coordinates, color, width) {
  const feature = new Feature(new LineString(coordinates));
  feature.setStyle(new Style({
    stroke: new Stroke({ color: color, width: width })
  }));
  drawingSource.addFeature(feature);
}

export function drawPoint(coordinate, color, size) {
  const feature = new Feature(new Point(coordinate));
  feature.setStyle(new Style({
    image: new CircleStyle({
      radius: size,
      fill: new Fill({ color: color })
    })
  }));
  drawingSource.addFeature(feature);
}

export function zoomToArea(area) {
  map.getView().fit([area.xMin, area.yMin, area.xMax, area.yMax], { padding: [20, 20, 20, 20] });
}