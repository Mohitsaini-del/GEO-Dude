CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE risk_cells (
  id SERIAL PRIMARY KEY, geom geometry(Point, 4326), rain_7d real, rain_30d real,
  elevation real, slope real, hist_water_freq real, risk text CHECK (risk IN ('low','moderate','high')),
  computed_at timestamptz DEFAULT now());
CREATE TABLE flood_extent (id SERIAL PRIMARY KEY, geom geometry(Polygon, 4326), event_date date);
CREATE INDEX ON risk_cells USING gist (geom);
CREATE INDEX ON flood_extent USING gist (geom);
