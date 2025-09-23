# --- Convert JPG/PNG to GeoTIFF for GEE logo embedding ---

source('src/paths.R')
# Input/output files
name <- "clim_adap_concept_figure_no_scenarios"
in_path  <-   paste0(path_gee, "/data-raw/pjcom/",name, ".jpg") 
out_path <- paste0(path_gee, "/data-processed/pjcom/",name, ".tif")    # name for output GeoTIFF

# Load package
library(terra)

# Read the image (terra reads JPG/PNG as RGB raster)
r <- rast(in_path)

# Assign arbitrary CRS and extent (unit square, 0–1), good enough for GEE
crs(r) <- "EPSG:4326"
ext(r) <- ext(0, 1, 0, 1)

# Write to GeoTIFF
writeRaster(
  r, out_path,
  datatype = "INT1U",                 # 8-bit unsigned
  gdal = c("COMPRESS=LZW", "TILED=YES"),
  overwrite = TRUE
)

cat("GeoTIFF written to:", out_path, "\n")
