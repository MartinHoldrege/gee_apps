// function for making a bivariate legend (grid)

function makeCell(hex) {
  return ui.Panel([], ui.Panel.Layout.flow('horizontal'), {
    backgroundColor: hex,
    border: '1px solid #999',
    width: '16px', height: '16px', margin: '0'
  });
}

function makeRow(colorRow) {
  return ui.Panel(colorRow.map(makeCell), ui.Panel.Layout.flow('horizontal'), {
    margin: '0', padding: '0'
  });
}

/**
 * makeBivariateLegend(spec)
 *
 * Builds a bivariate (matrix-style) legend as a ui.Panel.
 *
 * Required inputs in `spec`:
 *   - n: Integer. Number of rows/columns (size of the grid = nxn).
 *   - colors: Array of arrays of hex strings. Each inner array is one row
 *             of colors, ordered bottom → top.
 *
 * Optional inputs in `spec`:
 *   - title: String. Title displayed above the legend.
 *   - xLabel: String. Title for the x-axis (shown below tick labels).
 *   - yLabel: String. Title for the y-axis (shown to the left of tick labels).
 *   - xTicks: Array of strings. Labels for x-axis ticks (left → right).
 *   - yTicks: Array of strings. Labels for y-axis ticks (bottom → top).
 *   - cellSize: Integer (px). Size of each square in the grid. Default = 22.
 *   - xOffset: Integer (px). Extra horizontal spacing to align x-axis labels
 *              under the grid. Default = 8.
 *   - yTickWidth: Integer (px). Fixed width for the y-axis tick column.
 *                 If not provided, width is estimated from label length.
 *   - yLabelWidth: Integer (px). Space reserved for the y-axis title. Default = 40.
 *    --yLabelOffsetPx: move down the y title
 *   - axisFontSize: String. Font size for axis titles (e.g. '11px').
 *   - tickFontSize: String. Font size for tick labels (e.g. '10px').
 *
 * Returns:
 *   - ui.Panel containing the complete legend (grid, tick labels, axis titles).
 */
function makeBivariateLegend(spec) {
  var n = spec.n;
  var cellSize = spec.cellSize || 22;        // bigger cells so labels don’t clip
  var xOffset  = spec.xOffset  || 8;         // small nudge to the right for x-axis

  // --- estimate y tick width from labels (fallback if none) ---
  var yLabs = (spec.yTicks || []);
  var maxLen = yLabs.reduce(function(m, s){ return Math.max(m, (s||'').length); }, 0);
  var approxChar = 6;                         // px per character (rough)
  var yTickWidthAuto = Math.max(26, cellSize, maxLen * approxChar + 10);
  var yTickWidth  = spec.yTickWidth || yTickWidthAuto;

  var yLabelWidth = spec.yLabelWidth || 40;   // space for y-axis title
  var gutterLeft  = yLabelWidth + yTickWidth; // computed left gutter
  var gridWidth   = n * cellSize;

  var wrap = ui.Panel({style: {padding: '6px 8px', border: '1px solid #ccc', width: 'auto'}});
  if (spec.title) wrap.add(ui.Label(spec.title, {fontWeight: 'bold', margin: '0 0 4px 0'}));

  // helpers
  function makeCell(hex) {
    return ui.Panel([], ui.Panel.Layout.flow('horizontal'), {
      backgroundColor: hex, border: '1px solid #999',
      width: cellSize + 'px', height: cellSize + 'px', margin: '0'
    });
  }
  function makeRow(colorRow) {
    return ui.Panel(colorRow.map(makeCell), ui.Panel.Layout.flow('horizontal'), {margin: '0', padding: '0'});
  }
  function tickRow(labels) {
    var row = ui.Panel({layout: ui.Panel.Layout.flow('horizontal'),
                        style: {margin: '2px 0 0 0', width: gridWidth + 'px'}});
    labels.forEach(function (lab) {
      row.add(ui.Label(lab, {
        fontSize: spec.tickFontSize || '10px',
        textAlign: 'center', width: cellSize + 'px', margin: '0'
      }));
    });
    return row;
  }
  function tickCol(labels) {
    var col = ui.Panel({layout: ui.Panel.Layout.flow('vertical'),
                        style: {margin: '0 4px 0 0', width: yTickWidth + 'px'}});
    labels.slice().reverse().forEach(function (lab) {
      col.add(ui.Label(lab, {
        fontSize: spec.tickFontSize || '10px',
        textAlign: 'right', width: (yTickWidth - 2) + 'px',
        height: cellSize + 'px', margin: '0', padding: '0'
      }));
    });
    return col;
  }

  // grid (bottom→top)
  var gridPanel = ui.Panel({layout: ui.Panel.Layout.flow('vertical'), style: {margin: '0'}});
  for (var r = n - 1; r >= 0; r--) gridPanel.add(makeRow(spec.colors[r]));

  // left gutter: [yLabel | yTicks]
  var yLabelCol = ui.Panel({
    layout: ui.Panel.Layout.flow('vertical'),
    style: {width: yLabelWidth + 'px', margin: '0 4px 0 0'}
  });
  
  // optional pixel offset for manual nudge
  var yLabelOffsetPx = spec.yLabelOffsetPx || 0;
  if (yLabelOffsetPx > 0) {
    yLabelCol.add(ui.Panel(null, null, {height: yLabelOffsetPx + 'px'})); // spacer above
  }
  
  // actual title
  yLabelCol.add(ui.Label(spec.yLabel || '', {
    fontSize: spec.axisFontSize || '11px',
    textAlign: 'center',
    margin: '0'
  }));
  
  // (optional) spacer below to keep things tidy
  yLabelCol.add(ui.Panel(null, null, {height: 0}));
  yLabelCol.add(ui.Label(spec.yLabel || '', {fontSize: spec.axisFontSize || '11px', margin: '0'}));

  var leftSide = ui.Panel({layout: ui.Panel.Layout.flow('horizontal'), style: {margin: '0'}});
  leftSide.add(yLabelCol);
  leftSide.add(tickCol(spec.yTicks || []));

  var mid = ui.Panel({layout: ui.Panel.Layout.flow('horizontal'), style: {margin: '0'}});
  mid.add(leftSide);
  mid.add(gridPanel);

  // bottom: [spacer = gutterLeft + xOffset | x ticks + title (exact grid width)]
  var bottomRow = ui.Panel({layout: ui.Panel.Layout.flow('horizontal'), style: {margin: '0'}});
  bottomRow.add(ui.Panel(null, null, {width: (gutterLeft + xOffset) + 'px'}));

  var xAxis = ui.Panel({layout: ui.Panel.Layout.flow('vertical'),
                        style: {margin: '0', width: gridWidth + 'px'}});
  xAxis.add(tickRow(spec.xTicks || []));
  xAxis.add(ui.Label(spec.xLabel || '', {
    fontSize: spec.axisFontSize || '11px',
    textAlign: 'center', width: gridWidth + 'px', margin: '2px 0 0 0'
  }));
  bottomRow.add(xAxis);

  wrap.add(mid);
  wrap.add(bottomRow);
  return wrap;
}

exports.makeBivariateLegend = makeBivariateLegend;

if(false) {
// ---------- EXAMPLE LEGEND SPECS ----------
var legends = {
  'Grazing × Fire (3×3)': function() {
    return makeBivariateLegend({
      title: 'Grazing × Fire (3×3)',
      n: 3,
      // bottom row, then middle, then top
      colors: [
        ['#e8e8e8','#b8d6be','#73ae80'],
        ['#dfb0d6','#b5b5b5','#5a9178'],
        ['#be64ac','#8c62aa','#3b528b']
      ],
      xLabel: 'Grazing →',
      yLabel: 'Longer title ↑',
      xTicks: ['Low','Med','High'],
      yTicks: ['Low','Med','High']
    });
  },
  'Climate × Drought (4×4)': function() {
    var p = [
      ['#f7f7f7','#e2e2e2','#cfcfcf','#bdbdbd'],
      ['#e6f0f5','#cfe2ee','#b8d3e5','#a1c4dc'],
      ['#cde6d0','#b2d8bb','#96caa6','#7abb91'],
      ['#a8ddb5','#7bccc4','#43a2ca','#0868ac']
    ];
    return makeBivariateLegend({
      title: 'Climate × Drought (4×4)',
      n: 4,
      colors: p, // already bottom→top
      xLabel: 'Aridity →',
      yLabel: 'Heat ↑',
      xTicks: ['L','M−','M+','H'],
      yTicks: ['L','M−','M+','H']
    });
  }
};

// ---------- UI: TWO SELECTORS, TWO LEGEND PANELS ----------
var leftSelect  = ui.Select({items: Object.keys(legends), value: 'Grazing × Fire (3×3)', style: {width: '240px'}});

var leftLegendPanel  = ui.Panel({style: {margin: '8px 0'}});


function updateLeft() {
  leftLegendPanel.clear();
  leftLegendPanel.add(legends[leftSelect.getValue()]());
}


leftSelect.onChange(updateLeft);


// Initial render
updateLeft();


// Layout
var leftCol = ui.Panel([ui.Label('Left layer legend', {fontWeight:'bold'}), leftSelect, leftLegendPanel],
                       ui.Panel.Layout.flow('vertical'), {width: '280px'});
var controlBar = ui.Panel([leftCol], ui.Panel.Layout.flow('horizontal'));
ui.root.insert(0, controlBar);

// (Optional) Map positioning
Map.setControlVisibility({all: true});
}
