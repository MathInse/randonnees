import './style.css';
import {Map, View} from 'ol';
import TileLayer from 'ol/layer/Tile';
import XYZ from 'ol/source/XYZ.js';
import proj4 from 'proj4';
import { register } from 'ol/proj/proj4.js';
import { get as getProjection } from 'ol/proj.js';
import TileGrid from 'ol/tilegrid/TileGrid.js';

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

const map = new Map({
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
    })
  ],
  view: new View({
    projection: 'EPSG:2056',
    resolutions: resolutions,
    center: [2600000, 1180000],
    zoom: 15
  })
});