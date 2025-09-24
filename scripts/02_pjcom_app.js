/********************************************************
 * Purpose:
 * Simple app to show basic layers shown in Noel et al 2025 (https://doi.org/10.1016/j.foreco.2025.123075)
 * showing pinyon juniper community suitability and related metrics. 
 * 
 * Script Started: Septer 22, 2025
 * 
 * Author: Martin Holdrege
 * 
 * 
 * *******************************************************
*/ 


// User-defined variables -----------------------------------------------------
 
var indexBackground = 0;
var indexMain = 1; // main map layer
var indexStates = 2; // change to 3 when transparency added
// change to 'visit' when app is operational--for tracking ~ visits to this app 
// (pasted into tag name used in google cloud metrics)
var usageSuffix = 'visit'; 
var usageAppName = 'futurepjcom'; // unique name for this app, (pasted into tag name used by cloud metrics)
// dependencies -----------------------------------------------------------

// Load module with functions 
// The functions, lists, etc are used by calling SEI.nameOfObjectOrFunction
var figF= require("users/MartinHoldrege/gee_apps:src/fig_functions.js");
// var f = require("users/MartinHoldrege/gee_apps:src/general_functions.js");
var figP= require("users/MartinHoldrege/gee_apps:src/fig_params_pjcom.js");
var load = require("users/MartinHoldrege/gee_apps:scripts/01_pjcom_load-layers.js");
var descript = require("users/MartinHoldrege/gee_apps:scripts/01_pjcom_description.js");
var usage = require("users/MartinHoldrege/gee_apps:src/usage_tracking.js"); // for usage tracking

// setup dictionaries ---------------------------------------------------

var varTypeD = load.varTypeD; // suitability variable
var scenD = load.scenD; // climate scenario

var selectD = {
    varLeft: Object.keys(varTypeD)[0], // variable
    varRight: Object.keys(varTypeD)[0],
    scenLeft: Object.keys(scenD)[0], // RCP, time-period
    scenRight: Object.keys(scenD)[4], 
    showBackground:false
};

// styles -----------------------------------------------------------------

var styleDrop = {fontSize: '11px', margin: '1px', width: '160px', whiteSpace: 'normal'};
var styleDropTitle = {fontSize: '12px', padding: '3px 1px 1px 1px', margin: '1px'};
var styleTitle =  {fontSize: '14px', padding: '0px', fontWeight: 'bold', margin: '1px'};

// functions --------------------------------------------------------------

var legendsD = figP.legendsD; // dictionary of functions that create legends

// Which legend to show for each variable key in varTypeD
function legendFactoryFor(varName) {
  var varType = varTypeD[varName];
  // adjust keys to match your varTypeD keys
  return legendsD[varType] || null; // null -> no legend
}

// add statesoutline
// purpose--the states outline gets removed when lower map levels are removed
// and re-added, so this adds the layer again

var addStatesBack = function(mapToChange) {
  figF.addLayerBack(mapToChange, figF.createStatesLayer(), indexStates, selectD.showBackground);
};


// Selector for variable type
var createSelectSp = function(mapToChange, updateFun, side) {
  return ui.Select({
    items: Object.keys(spD),
    value: selectD['sp' + side], // the default value
    onChange: function(x) {
      selectD['sp' + side] = x;  // Update the variable selection
      updateFun(mapToChange);
    },
    style: styleDrop
  });
};

// loads the map for the left panel, based on the contents of the
// selectD dictionary
var updateLeftMap = function(mapToChange) {
  var lyr = load.loadLayer(selectD.varLeft, selectD.scenLeft);
  mapToChange.layers().set(indexMain, lyr);
};

var updateRightMap = function(mapToChange) {
  var lyr = load.loadLayer(selectD.varRight, selectD.scenRight);
  mapToChange.layers().set(indexMain, lyr);
};

// mapToChange is the ui.Map to add to
// side is 'Left' or 'Right'
// updateFun is your existing updateLeftMap / updateRightMap
// position is 'top-left' or 'top-right'
// extraWidgets is list of extra widgets that can be added
var addSelectors = function (mapToChange, side, updateFun, position, extraWidgets) {

    var labelVar = ui.Label('Select Variable:', styleDropTitle);
    var labelScen = ui.Label("Select Climate Scenario:", styleDropTitle);
    var labelVar2 = ui.Label("(*denotes variable only available for future time-periods)", 
      {fontSize: '11px',
      padding: '1px 1px 1px 1px', 
      margin: '1px',
      whiteSpace: 'normal',  // Allow text wrapping
      width: '160px' });

    // Configure a selection dropdown to allow the user to choose
    // between images, and set the map to update when a user 
    // makes a selection.
    
    // Variable dropdown
    var selectVar = ui.Select({
      items: Object.keys(varTypeD),
      value: selectD['var' + side],
      style: styleDrop
    });
    
    
    // Scenario dropdown
    var selectScen = ui.Select({
      items: Object.keys(scenD),
      value: selectD['scen' + side],
      style: styleDrop
    });

    // Legend holder (compact; won’t stretch vertically)
    var legendHolder = ui.Panel({style: {margin: '4px 0 0 0'}});

    // Build/update the legend for the given variable key
    function updateLegendFor(varName) {
      legendHolder.clear();
      var factory = legendFactoryFor(varName);
      if (factory) legendHolder.add(factory()); // factory returns a ready-made panel/widget
    }
    
    // Wire up handlers
    // variable
    selectVar.onChange(function(x) {
      selectD['var' + side] = x;
      updateFun(mapToChange);          // refresh the map layer
      updateLegendFor(x);              // refresh legend (var change ONLY)
    });
    
    // climate scenario
    selectScen.onChange(function(x) {
      selectD['scen' + side] = x;
      updateFun(mapToChange);          // refresh the map layer
      // intentionally do NOT touch the legend here
    });
    
    // Initial legend render (based on initial var selection)
    updateLegendFor(selectD['var' + side]);
    
      // Build widget list
    var widgets = [labelVar, labelVar2, selectVar, labelScen, selectScen];
    if (extraWidgets && extraWidgets.length) widgets = widgets.concat(extraWidgets);
    widgets.push(legendHolder);
    
    var controlPanel =
        ui.Panel({
            widgets: widgets,
            style: {
                position: position,
                padding: '2px',
                margin: '2px'
            }
        });
    mapToChange.add(controlPanel);
};



// setup the two maps ----------------------------------------------------

// Create the left map, and have it display the first layer.
var leftMap = ui.Map();
leftMap.setControlVisibility(true);
leftMap.centerObject(ee.Image(load.path + 'pj_overlay_fullwest_numeric_layers'), 5); // update as needed

// Create the right map, and have it display the last layer.
var rightMap = ui.Map();
rightMap.setControlVisibility(true);

// background/states outline functionality ----------------------------


// 4th layer: Add the states outline layer 
leftMap.layers().set(indexStates, figF.createStatesLayer()); //  on top of ther layers
rightMap.layers().set(indexStates, figF.createStatesLayer()); //  on top of ther layers

// create checkboxes --------------------------------------------------

var backgroundCheckbox = figF.createBackgroundCheckbox2Maps({
  mapToChange1: leftMap,
  mapToChange2: rightMap,
  index1: indexBackground,
  index2: indexStates,
  dict: selectD
});

// add selectors ---------------------------------------------------------

// add selectors to the maps
addSelectors(leftMap,  'Left',  updateLeftMap,  'top-left',  [backgroundCheckbox]);
addSelectors(rightMap, 'Right', updateRightMap, 'top-right');


// create the split panel -----------------------------------------------


// Create a SplitPanel to hold the adjacent, linked maps.
var splitPanel = ui.SplitPanel({
    firstPanel: ui.Panel({
      widgets: [leftMap],
      style: {width: '37%', height: '100%'}  // changing the width percent so slider is more centered
    }),
    secondPanel: rightMap,
    wipe: true,
    style: {
        stretch: 'both'
    }
});

// Set the SplitPanel as the only thing in the UI root.
ui.root.widgets().reset([splitPanel]);
var linker = ui.Map.Linker([leftMap, rightMap]);
// leftMap.centerObject(load.histSEI, 6); // centering on one of the images

// add the layers and the selectors
// this makes the maps appear when the page loads

// first layer
leftMap.layers().set(indexBackground, figF.createBackgroundLayer('white')); 
rightMap.layers().set(indexBackground, figF.createBackgroundLayer('white')); 

// second layer
updateLeftMap(leftMap);
updateRightMap(rightMap);


ui.root.insert(0,descript.panel);



// add legends --------------------------------------------------------
// and checkboxes

/*
var legendsPanel = ui.Panel({widgets: [backgroundCheckbox]});
// put checkbox for backgroun here when that's created


var legendsTitle = ui.Panel({widgets: [
  ui.Label('Legends:', {fontSize: '14px', 
    fontWeight: 'bold', padding: '0px', margin: '10px 4px 0px 4px'})]});
legendsPanel.add(legendsTitle);
legendsPanel.add(figP.legends);
ui.root.insert(1,legendsPanel);
*/


// usage ------------------------------------------------------------------------
// Track approximate visits (one ping per load, deduped by 20 min)
// usage.initVisit(usageAppName, usageSuffix);





