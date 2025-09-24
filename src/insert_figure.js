/**
 * Insert a high-resolution, scrollable image with Expand/Collapse buttons into a sidebar.
 *
 * Quick use:
 *   var fig = require('users/MartinHoldrege/gee_apps:src/insert_figure.js');
 *   fig.mount({
 *     container: description,                 // ui.Panel to append into
 *     sidebar: panel,                         // ui.Panel whose width is toggled
 *     assetId: 'projects/.../clim_adap_concept_figure_no_scenarios',
 *     headerText: 'Framework',
 *     headerStyle: styleHeader,
 *     linkStyle: styleUrl,
 *     small: { panelW: 520, imgW: 465, imgH: 450 },
 *     large: { panelW: 980, imgW: 900, imgH: 650 },
 *     hiresDim: 2400,                         // render size for crisp text
 *     start: 'small',                         // 'small' | 'large'
 *     border: true                            // thin border around image
 *   });
 *
 * Required opts:
 *   - container: ui.Panel   // section to mount into
 *   - sidebar:   ui.Panel   // resized on expand/collapse
 *   - assetId:   string     // RGB image asset id (expects bands b1,b2,b3 in 0–255)
 *
 * Optional opts (defaults shown above):
 *   - headerText, headerStyle, linkStyle
 *   - small: {panelW, imgW, imgH}
 *   - large: {panelW, imgW, imgH}
 *   - hiresDim: number      // request size sent to server (use 2–3× viewport width)
 *   - start: 'small'|'large'
 *   - showLink: boolean
 *   - border: boolean
 *
 * Returns:
 *   { thumb, expand(), collapse() }
 *
 * Notes:
 *   - The ui.Thumbnail *is* the viewport: it gets its own H/V scrollbars when
 *     its style.width/height are smaller than the requested hiresDim content.
 *   - Ensure sidebar width ≥ thumbnail width, or the right edge will clip.
 *   - Adjust .visualize() in this module if your asset uses different band names/ranges.
 */

exports.mount = function(opts) {
  // ---- defaults ----
  var small = (opts.small || { panelW: 520, imgW: 465, imgH: 450 });
  var large = (opts.large || { panelW: 980, imgW: 900, imgH: 650 });
  var hires = (opts.hiresDim || 2400);
  var start = (opts.start || 'small');  // 'small' | 'large'
  var showLink = (opts.showLink !== false);
  var headerStyle = opts.headerStyle || {fontSize: '15px', fontWeight: 'bold', margin: '0 0 6px 0'};
  var linkStyle   = opts.linkStyle   || {fontSize: '11px', color: 'blue', textDecoration: 'underline', margin: '6px 0 0 0'};
  var borderOn    = !!opts.border;

  // ---- required inputs ----
  var container = opts.container;  // ui.Panel where to add widgets
  var sidebar   = opts.sidebar;    // ui.Panel to resize on expand/collapse
  var assetId   = opts.assetId;    // ee.Image asset id (RGB GeoTIFF/logo)
  if (!container || !sidebar || !assetId) throw 'container, sidebar, and assetId are required';

  // ---- image & thumbnail (thumbnail is the scrollable viewport) ----
  var logo = ee.Image(assetId).visualize({bands: ['b1','b2','b3'], min: 0, max: 255});

  var thumb = ui.Thumbnail({
    image: logo,
    params: { dimensions: hires, format: 'png' },
    style: { padding: '0' }
  });

  function setSize(preset) {
    sidebar.style().set('width',  preset.panelW + 'px');
    thumb.style().set('width',    preset.imgW   + 'px');
    thumb.style().set('height',   preset.imgH   + 'px');
    if (borderOn) thumb.style().set('border', '1px solid #ccc');
  }

  var expandBtn   = ui.Button('Expand figure',   function() { setSize(large);   });
  var collapseBtn = ui.Button('Collapse figure', function() { setSize(small);   });

  // ---- mount into the container ----
  container.add(ui.Panel([expandBtn, collapseBtn], ui.Panel.Layout.Flow('horizontal')));
  if (opts.headerText) container.add(ui.Label(opts.headerText, headerStyle));
  container.add(thumb);

  if (showLink) {
    var fullUrl = logo.getThumbURL({dimensions: Math.max(hires * 1.5, 3600), format: 'png'});
    container.add(ui.Label({ value: 'Open full-size image in new tab', targetUrl: fullUrl, style: linkStyle }));
  }

  // initialize size
  setSize(start === 'large' ? large : small);

  // return handles if you ever want to control it programmatically
  return {
    thumb: thumb,
    expand: function(){ setSize(large); },
    collapse: function(){ setSize(small); }
  };
};
