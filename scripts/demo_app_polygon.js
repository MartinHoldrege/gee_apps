/**** Minimal Reprex: Draw polygon ≥ MIN_KM2, summarize NDVI histogram ****/

// --- CONFIG (keep it simple) ---
var YEAR      = 2020;
var MIN_KM2   = 20;      // minimum polygon area
var SCALE_M   = 1000;    // analysis scale (~1 km)
var BINS      = 30;      // histogram bins

// --- UI ---
var panel = ui.Panel({style: {width: '320px'}});
var title = ui.Label('NDVI regional summary', {fontWeight: 'bold', fontSize: '16px'});
var status = ui.Label('Draw a polygon (≥ ' + MIN_KM2 + ' km²), then click Summarize.');
var btn = ui.Button({label: 'Summarize', disabled: true, onClick: summarize});
var chartHolder = ui.Panel();
panel.add(title);
panel.add(status);
panel.add(btn);
panel.add(chartHolder);
Map.add(panel);

// --- Draw tools (clean reset) ---
var dt = Map.drawingTools();

// Remove any leftover layers the App might restore
while (dt.layers().length() > 0) {
  dt.layers().remove(dt.layers().get(0));
}

dt.setLinked(false);
dt.setShown(true);

// Create a persistent ROI layer and make it the ACTIVE target
var roiLayer = ui.Map.GeometryLayer({
  geometries: [],
  name: 'ROI',
  color: 'FF0000'
});
dt.layers().add(roiLayer);

// Force polygon mode and target the ROI layer (prevents "geometry layer 1")
dt.setDrawModes(['polygon']);
if (dt.setShape) dt.setShape('polygon');
if (dt.setLayer) dt.setLayer(roiLayer);

// Start drawing
dt.draw();

// If Apps ever flips modes, re-assert our target/mode on each edit/draw
function ensurePolygonIntoROI() {
  dt.setDrawModes(['polygon']);
  if (dt.setShape) dt.setShape('polygon');
  if (dt.setLayer) dt.setLayer(roiLayer);
}
dt.onDraw(ui.util.debounce(function(){ ensurePolygonIntoROI(); validateArea(); }, 100));
dt.onEdit(ui.util.debounce(function(){ ensurePolygonIntoROI(); validateArea(); }, 100));


// --- Helpers ---
// --- Helpers ---
function getDrawnFC() {
  var eeObj = roiLayer.getEeObject();             // read exactly our ROI layer
  return eeObj ? ee.FeatureCollection(eeObj) : null;
}



function validateArea() {
  btn.setDisabled(true);
  status.setValue('Draw a polygon (≥ ' + MIN_KM2 + ' km²).');

  var fc = getDrawnFC();
  if (!fc) return;

  fc.size().evaluate(function(n){
    if (!n) return;
    var geom = fc.geometry();
    ee.Number(geom.area(1)).divide(1e6).evaluate(function(km2){
      if (km2 == null) return;
      if (km2 < MIN_KM2) {
        status.setValue('Polygon is ' + km2.toFixed(1) + ' km² (< ' + MIN_KM2 + '). Enlarge it.');
      } else {
        status.setValue('Polygon OK: ' + km2.toFixed(1) + ' km². Click Summarize.');
        btn.setDisabled(false);
      }
    });
  });
}

// Load simple NDVI for YEAR (median of MOD13Q1)
function loadNDVI(year) {
  var ic = ee.ImageCollection('MODIS/061/MOD13Q1')
    .filterDate(ee.Date.fromYMD(year,1,1), ee.Date.fromYMD(year+1,1,1))
    .select('NDVI');
  var img = ic.median().multiply(0.0001).rename('ndvi')  // scale to [-1,1]
    .reproject({crs: 'EPSG:5070', scale: SCALE_M});
  return img;
}

// Histogram as Nx2 ee.Array: [binStart, count]
function ndviHistogram(img, region) {
  var p = img.reduceRegion({
    reducer: ee.Reducer.percentile([2,98]),
    geometry: region, scale: SCALE_M, bestEffort: true, tileScale: 4, maxPixels: 1e6
  });
  var p2  = ee.Number(p.get('ndvi_p2'));
  var p98 = ee.Number(p.get('ndvi_p98'));

  var histList = img.reduceRegion({
    reducer: ee.Reducer.fixedHistogram(p2, p98, BINS),
    geometry: region, scale: SCALE_M, bestEffort: true, tileScale: 4, maxPixels: 1e9
  }).get('ndvi');

  return ee.Array(ee.List(histList)); // ensure Array
}

// Chart directly from the Nx2 Array
function chartHistogram(histArray, title) {
  var counts = histArray.slice(1, 1, 2).project([0]); // column 1
  var bins   = histArray.slice(1, 0, 1).project([0]); // column 0
  return ui.Chart.array.values(counts, 0, bins)
    .setChartType('ColumnChart')
    .setOptions({
      title: title,
      legend: {position: 'none'},
      vAxis: {title: 'Count'},
      hAxis: {title: 'NDVI (bin start)'}
    });
}

// --- Summarize button handler ---
function summarize() {
  btn.setDisabled(true);
  chartHolder.clear();

  var fc = getDrawnFC();
  if (!fc) { status.setValue('No polygon found.'); btn.setDisabled(false); return; }
  fc.size().evaluate(function(n){
    if (!n) { status.setValue('No polygon found.'); btn.setDisabled(false); return; }

    var region = fc.geometry();
    ee.Number(region.area(1)).divide(1e6).evaluate(function(km2){
      if (km2 == null || km2 < MIN_KM2) {
        status.setValue('Polygon is ' + (km2 ? km2.toFixed(1) : '0') + ' km² (< ' + MIN_KM2 + '). Enlarge it.');
        btn.setDisabled(false);
        return;
      }
      status.setValue('Summarizing… (' + km2.toFixed(1) + ' km²)');

      var img = loadNDVI(YEAR);
      // Optional preview for context
      Map.layers().set(0, ui.Map.Layer(img, {min:0, max:0.9, palette:['white','lightgreen','green']}, 'NDVI '+YEAR, true, 0.9));

      ndviHistogram(img, region).evaluate(function(h){
        if (!h || h.length === 0) {
          status.setValue('No data in polygon. Move/expand.');
          btn.setDisabled(false);
          return;
        }
        chartHolder.add(chartHistogram(ee.Array(h), 'NDVI ' + YEAR + ' — Histogram'));
        status.setValue('Done. ' + km2.toFixed(1) + ' km².');
        btn.setDisabled(false);
      });
    });
  });
}

// Initial map view
Map.setCenter(-110.9, 39.2, 6);

