/*
  Purpose: provide the description text for the PJ app

*/
// dependencies -----------------------------------------------------------------------------

var f = require("users/MartinHoldrege/gee_apps:src/general_functions.js");
var insert = require('users/MartinHoldrege/gee_apps:src/insert_figure.js');

///////////////////////////////////////////////////////////////
//      Set up panels and for Description            //
///////////////////////////////////////////////////////////////

// styles ---------------------------------------------------------

// style elements for text
var mt = '10px'; var mr = ' 10px'; var mb = ' 10px'; var ml = ' 10px'; // top, right, bottom and left margins
var margin = mt + mr + mb + ml;
var marginNoTB = '0px' + mr + ' 0px' + ml; // no top and bottom margines
var marginNoT = '0px' + mr + mb + ml; // no top  margin's
var marginNoB = mt + mr + ' 0px' + ml; // no bottom  margin's
var fontSizeText = '11px';
var styleText = {fontSize: fontSizeText, margin: mt + mr + mb + ml};
var styleTextNoTB =  f.updateDict(styleText, 'margin', marginNoTB);
var styleHeader = {fontSize: '15px', fontWeight: 'bold'};
var styleCheckbox = {fontSize: '12px', width: '150px'};

var styleUrl = {
  fontSize: fontSizeText, 
  color: 'blue', 
  textDecoration: 'underline',
  margin: marginNoTB
};


// Set up title and summary widgets

//App title
var title = ui.Label('Estimated pinyon-juniper community metrics, bivariate analyses and climate adaptation categories', {fontSize: '18px', fontWeight: 'bold', color: '4A997E'});

// Create a panel to hold text
var panelWidth = 250; // also used for setting the dimensions of the inset image
var panelWidthLarge = 700 // panel width when expand to view inset image
var panel = ui.Panel({
  widgets:[title],//Adds header and text
  style:{width: panelWidth.toFixed(0) + 'px',position:'middle-left'}});


// text for the main panel

// first paragraph
var par1 = "This app visualizes current and projected future community suitability for pinyon and juniper tree species of the western US. Projections of community suitability were calculated by combining individual species' suitability projections from Noel et al. (2025b), using a distance-weighted method. The suitability projections are at a 1 km grid cell size, and are additionally assessed against data representing other management priorities, including locations of mature and old-growth (MOG) woodlands, burn probability, and a metric of potential refugia (calculated from our community suitability data). We compare these different  data to identify valuable/vulnerable locations on the landscape that may benefit from similar management actions, and to further inform conservation efforts in PJ woodlands.";

// 2nd paragraph
var par2a =    ui.Label({
    value: 'Data underlying these visualizations are available from ScienceBase',
    style: styleTextNoTB, // no bottom margin
  });

var par2b =    ui.Label({
    value: '(https://doi.org/10.5066/P14NPI9L).',
    targetUrl: 'https://doi.org/10.5066/P14NPI9L',
    style: styleUrl
  });

var par3a = ui.Label({
    value: 'Further details about the research that developed these projections' + 
    ' are available in Noel et al. (2025)',
    style: f.updateDict(styleText, 'margin', marginNoB), // no bottom margin
  });

var remLink = ui.Label({
    value: '(https://doi.org/10.1016/j.foreco.2025.123075).',
    targetUrl: 'https://doi.org/10.1016/j.foreco.2025.123075',
    style: styleUrl
  });
  
var par3b = ui.Label({
    value: 'Individual tree species projections can be found in Noel et al. (2025b)',
    style: f.updateDict(styleText, 'margin', marginNoB), // no bottom margin
  });
  
var par3bLink = ui.Label({
  value: '(https://doi.org/10.1016/j.foreco.2025.123075).',
  targetUrl: 'https://doi.org/10.1016/j.foreco.2025.123075',
  style: f.updateDict(styleUrl, 'margin', marginNoT)
});
  
var par4 = ui.Label({
    value: 'For more research on climate adaptation in dryland ecosystems, visit',
    style: f.updateDict(styleText, 'margin', marginNoTB), // no bottom margin
  });
  
var detLink = ui.Label({
    value: 'drylandecology.org.',
    targetUrl: 'https://sites.google.com/view/dryland-ecohydrology-team/home',
    style: f.updateDict(styleUrl, 'margin', marginNoT)
  });



// how to use
var howTo = "Separate layers can be selected on both sides of the slider to allow for comparison. " +  
"Use the 'Select Variable' drop-down menu to select the variable to display on the map, and use the " + 
"'Select Climate Scenario' drop-down menu to display results for a given emissions scenario and " + 
"time-period combination (note that variables 'HCFS' and 'Climate Adaptation Category' are " + 
"only available for future time periods).";

// abbrevations --------------------------
var abbrevExplain = ui.Label({
    value: 'Descriptions of variables and climate scenarios:',
    style: f.updateDict(styleText, 'margin', marginNoT), // 
  });

// bullets describing the abbreviation
var bulletsText = [
 "'Community Suitability' is a continuous variable (0 to 5.6) estimating environmental " + 
 "suitability for PJ communities under a given climate scenario, where a value of 5.6 " + 
 "indicates high community suitability.",
 "'Historic contribution to future suitability (HCFS)' is a continuous variable (0 to 1) estimating a location's ability to act as refugia for PJ species. In general terms, HCFS is calculating the contribution of current species composition and suitabilities towards future community suitability that is possible when considering all species within 200 km distance as compared to potential future community suitability when considering only species currently present in that cell. Here, an HCFS value of 1 indicates that future community suitability can be fully supported by the current community composition and sutiabilities, and 0 indicates that future community suitability is driven by species not currently present (e.g., a species not currently present but that has high suitability in that location in the future).",
 "'Community suitability & HCFS' is a categorical, bivariate analysis of both community suitability and HCFS values for a given cell. We combine community suitability and HCFS to identify locations where current community species are capable of supporting high estimated suitability in the future. 'Community suitability' (X-axis) and 'HCFS' (Y-axis) are both binned at their 25% and 75% percentiles of current community suitability and HCFS (respectively) to highlight to lowest and highest values of these variables and identify where high/low values of these data co-occur on the landscape." ,
 "'Community suitability & PJ MOG' is a categorical, bivariate analysis of both community suitability values and PJ-MOG amounts for a given cell. We combine community suitability and PJ-MOG to identify locations of high value resource overlap. 'Community suitability' (X-axis) and 'PJ-MOG' (Y-axis) are both binned at their 25% and 75% percentiles of current community suitability and PJ-MOG (respectively) to highlight to lowest and highest values of these variables in which management actions may diverge in their goals.",
 "'Community suitability & BP' is a categorical, bivariate analysis of both community suitability and burn probability (BP) values for a given cell. We combine community suitability and BP to identify where high & low burn probabilityes align with locations of high and low community suitablity. 'Community suitability' (X-axis) and 'BP' (Y-axis) are both binned at their 25% and 75% percentiles of current community suitability and BP (respectively) to highlight to lowest and highest values of these variables in which management actions may diverge in their goals.",
 "'Climate Adaptation Category' is a categorical analysis combining data on future community suitability, burn probability, and HCFS. The framework categorizes areas by combinations of high and low (above or below  mean) community suitability, burn probability, and HCFS, and may indicate how management resources could be prioritized for greater likelihood of long-term conservation success in the context of anticipatory management planning.",
 "Future climate conditions are represented by SSP2-4.5 (moderate emissions), SSP3-7.0 (moderate-high emissions), and SSP5-8.5 (high emissions) scenarios for both mid-century (2041-2060) and end-century (2081–2100)."
  ];
  

var lastPar = "Variable layers may differ in extent based on data availability (e.g., burn probability and PJ-MOG data are only available for the U.S.), and are masked to a 20km buffer around occurrence points used to fit models.";

var bulletsLabel = bulletsText.map(function(x) {
  return ui.Label({
    value: '• ' + x,
    style: {fontSize: fontSizeText, margin: '0px' + mr + ' 0px 20px'},
  });
});

var bulletsPanel = ui.Panel({
  widgets: [abbrevExplain].concat(bulletsLabel),
  layout: ui.Panel.Layout.Flow('vertical')
});

// Make a slot where the figure should go
var figureSlot = ui.Panel();  // empty container


var description = ui.Panel([
  ui.Label({
    value:'Description',
    style: styleHeader,
  }),
  ui.Label({
    value: par1,
    style: styleText
  }),
  par2a, par2b,
  par3a, remLink, 
  par3b, par3bLink,
  par4, detLink,
  figureSlot,
  ui.Label({
    value:'How to Use',
    style: styleHeader,
  }),
  ui.Label({
    value: howTo,
    style: styleText
  }),
  bulletsPanel,
  ui.Label({
    value: lastPar, 
    style: styleText
  }),
  ui.Label({
    value:'Disclaimer',
    style: styleHeader,
  }),
  ui.Label({
    value: 'Although the underlying data and article have been reviewed and published,' + 
    ' this app is not official and comes with no warranty.',
    style: styleText
  }),
  ui.Label({
    value: 'App created by Martin Holdrege',
    style: {fontSize: '10px', margin: margin}
  }),
]);

insert.mount({
  container: figureSlot,   // where to insert the widgets
  sidebar: panel,           // the sidebar panel whose width we toggle
  headerText: 'Climate Adapatation Framework',
  assetId: 'projects/ee-martinholdrege/assets/misc/pjcom/clim_adap_concept_figure_no_scenarios',
  // figure is 3600x3500 so keeping those dimensions
  small: { panelW: panelWidth, imgW: (panelWidth - 50), imgH: (panelWidth -50)*36/35 },
  large: { panelW: panelWidthLarge, imgW: (panelWidthLarge - 50), imgH: (panelWidthLarge -50)*36/35 },
  headerStyle: styleHeader, // reuse your styles
  linkStyle: styleUrl
});

exports.panel = panel.add(description);

// testing
// ui.root.insert(0,panel);

