/********************************************************
 * Purpose:
 * Minimal example showing how to read the pinyon-juniper (PJ) suitability
 * assets in Google Earth Engine, what bands they contain, and how to
 * display each variable type.
 *
 * These are the layers described in Noel et al. (2025),
 * https://doi.org/10.1016/j.rama.2024.09.002
 * Underlying data: https://doi.org/10.5066/P13BZMAT
 *
 * This script is meant to illustraight how the files can be read it. It shows
 * one species (Pinus edulis) as an example; swap in any asset path below.
 *
 * *******************************************************/

// Asset paths (one image per species) ---------------------------------------
// Each image is a multi-band ee.Image covering the western US (1 km grid).

var path = 'projects/ee-martinholdrege/assets/misc/pj_niche/';
var suffix = '_suitability_layers_01102025';

var assets = {
  'Juniperus californica (California juniper)':   path + 'juniperus_californica'  + suffix,
  'Juniperus deppeana (Alligator juniper)':       path + 'juniperus_deppeana'     + suffix,
  'Juniperus monosperma (Oneseed juniper)':       path + 'juniperus_monosperma'   + suffix,
  'Juniperus occidentalis (Western juniper)':     path + 'juniperus_occidentalis' + suffix,
  'Juniperus osteosperma (Utah juniper)':         path + 'juniperus_osteosperma'  + suffix,
  'Juniperus scopulorum (Rocky Mountain juniper)':path + 'juniperus_scopulorum'   + suffix,
  'Pinus cembroides (Mexican pinyon)':            path + 'pinus_cembroides'       + suffix,
  'Pinus edulis (Colorado pinyon)':               path + 'pinus_edulis'           + suffix,
  'Pinus monophylla (Single-leaf pinyon)':        path + 'pinus_monophylla'       + suffix
};

print('Available species assets:', assets);

/*
  The same 9 paths, written out in full. Any one of these can be dropped straight into ee.Image():

  Juniperus californica (California juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_californica_suitability_layers_01102025

  Juniperus deppeana (Alligator juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_deppeana_suitability_layers_01102025

  Juniperus monosperma (Oneseed juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_monosperma_suitability_layers_01102025

  Juniperus occidentalis (Western juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_occidentalis_suitability_layers_01102025

  Juniperus osteosperma (Utah juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_osteosperma_suitability_layers_01102025

  Juniperus scopulorum (Rocky Mountain juniper)
    projects/ee-martinholdrege/assets/misc/pj_niche/juniperus_scopulorum_suitability_layers_01102025

  Pinus cembroides (Mexican pinyon)
    projects/ee-martinholdrege/assets/misc/pj_niche/pinus_cembroides_suitability_layers_01102025

  Pinus edulis (Colorado pinyon)
    projects/ee-martinholdrege/assets/misc/pj_niche/pinus_edulis_suitability_layers_01102025

  Pinus monophylla (Single-leaf pinyon)
    projects/ee-martinholdrege/assets/misc/pj_niche/pinus_monophylla_suitability_layers_01102025

  e.g.
    var img = ee.Image('projects/ee-martinholdrege/assets/misc/pj_niche/pinus_edulis_suitability_layers_01102025');
*/


// Band structure -------------------------------------------------------------
/*
  Scenario codes used in band names:
    245mid, 370mid, 585mid  -- SSP2-4.5, SSP3-7.0, SSP5-8.5 for 2041-2060
    245end, 370end, 585end  -- same scenarios for 2081-2100

  Bands in each image:

    current_suitability
        Environmental suitability under current climate, 0-1
        (1 = maximum suitability).

    suitability_<scen>            e.g. suitability_245mid
        Suitability under the given future scenario/time-period, 0-1.

    suitability_change_<scen>     e.g. suitability_change_245mid
        Future minus current suitability, -1 to 1.

    robust_category_<scen>        e.g. robust_category_245mid
        Categorical (0-8) summary of the direction of suitability change and
        whether models agree (robust = >90% of projections agree), and whether
        suitability crosses the model-defined suitability threshold.
        See the category codes listed further down.

    transparency_mask_binary
        1 where the cell is >20 km from an occurrence point used to fit the
        models (i.e. outside the mapped current range), 0 otherwise.
        In the app this is used to grey out / lighten those areas.
*/

// Read one species and check its bands ---------------------------------------

var img = ee.Image(assets['Pinus edulis (Colorado pinyon)']);
print('Band names:', img.bandNames());  // useful for confirming the naming above

var scen = '245mid'; // pick any of: 245mid, 370mid, 585mid, 245end, 370end, 585end


// Visualization parameters ---------------------------------------------------
// (These match the app; adjust as you like.)

// suitability: viridis
var visSuit = {
  min: 0,
  max: 1,
  palette: ['#440154', '#443983', '#31688E', '#21918C', '#35B779', '#90D743', '#FDE725']
};

// change in suitability: red (loss) - white - blue (gain)
var visChange = {min: -1, max: 1, palette: ['#8B1A1A', '#FFFFFF', '#191970']};

// robust change category: colors are in code order 0-8
var visCategory = {
  min: 0,
  max: 8,
  palette: ['#888888', '#88CCEE', '#CC6677', '#661100', '#44AA99',
            '#332288', '#117733', '#6699CC', '#DDCC77']
};

/*
  robust_category codes:
    0  Below threshold                        (#888888)
    1  Above threshold, decreasing            (#88CCEE)
    2  Robust decrease to threshold           (#CC6677)
    3  Robust decrease to below threshold     (#661100)
    4  Robust increase to threshold           (#44AA99)
    5  Above threshold, increasing            (#332288)
    6  Robust increase to above threshold     (#117733)
    7  Above threshold, nonrobust change      (#6699CC)
    8  Nonrobust near threshold               (#DDCC77)
*/


// Example maps ---------------------------------------------------------------

Map.setCenter(-111.5, 39.0, 5);

// 1. Current suitability
Map.addLayer(img.select('current_suitability'), visSuit, 'Current suitability');

// 2. Future suitability
Map.addLayer(img.select('suitability_' + scen), visSuit,
             'Suitability ' + scen, false);

// 3. Change in suitability (future - current)
Map.addLayer(img.select('suitability_change_' + scen), visChange,
             'Change in suitability ' + scen, false);

// 4. Robust change category
Map.addLayer(img.select('robust_category_' + scen), visCategory,
             'Change category ' + scen, false);

// 5. Occurrence mask: areas >20 km from an occurrence point
Map.addLayer(img.select('transparency_mask_binary').selfMask(),
             {palette: ['black']}, 'Outside current range mask', false);


