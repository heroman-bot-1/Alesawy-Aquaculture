PRAGMA foreign_keys = ON;

-- SQLite local-first schema draft. All timestamps are ISO-8601 UTC strings.
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL,
  checksum TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, default_currency TEXT NOT NULL DEFAULT 'EGP', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), display_name TEXT NOT NULL,
  email TEXT, role TEXT NOT NULL CHECK(role IN ('owner','admin','manager','technician','viewer')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), name TEXT NOT NULL,
  country_code TEXT, region TEXT, timezone TEXT NOT NULL DEFAULT 'Africa/Cairo', system_type TEXT NOT NULL,
  water_type TEXT NOT NULL CHECK(water_type IN ('freshwater','brackish','marine','other')),
  created_at TEXT NOT NULL, archived_at TEXT
);
CREATE TABLE IF NOT EXISTS production_units (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id), name TEXT NOT NULL,
  unit_type TEXT NOT NULL CHECK(unit_type IN ('pond','tank','raceway','cage','biofloc','ras','other')),
  volume_m3 REAL, area_m2 REAL, max_depth_m REAL, notes TEXT, created_at TEXT NOT NULL,
  CHECK(volume_m3 IS NULL OR volume_m3 > 0), CHECK(area_m2 IS NULL OR area_m2 > 0)
);
CREATE TABLE IF NOT EXISTS species (
  id TEXT PRIMARY KEY, scientific_name TEXT NOT NULL, common_name_en TEXT NOT NULL,
  common_name_ar TEXT, taxon_group TEXT NOT NULL CHECK(taxon_group IN ('finfish','shrimp','other')),
  water_compatibility TEXT NOT NULL DEFAULT 'unknown', reference_status TEXT NOT NULL DEFAULT 'unreviewed'
);
CREATE TABLE IF NOT EXISTS life_stages (
  id TEXT PRIMARY KEY, species_id TEXT NOT NULL REFERENCES species(id), name TEXT NOT NULL,
  min_weight_g REAL, max_weight_g REAL, description TEXT,
  CHECK(min_weight_g IS NULL OR min_weight_g >= 0), CHECK(max_weight_g IS NULL OR max_weight_g > min_weight_g)
);
CREATE TABLE IF NOT EXISTS production_cycles (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id), unit_id TEXT NOT NULL REFERENCES production_units(id),
  species_id TEXT NOT NULL REFERENCES species(id), life_stage_id TEXT REFERENCES life_stages(id), name TEXT NOT NULL,
  start_date TEXT NOT NULL, planned_end_date TEXT, actual_end_date TEXT, status TEXT NOT NULL DEFAULT 'planned'
    CHECK(status IN ('planned','active','paused','completed','cancelled')),
  stocking_count INTEGER CHECK(stocking_count IS NULL OR stocking_count >= 0), stocking_mean_weight_g REAL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS stock_events (
  id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL REFERENCES production_cycles(id), event_type TEXT NOT NULL
    CHECK(event_type IN ('stocking','mortality','transfer_in','transfer_out','harvest','adjustment')),
  event_at TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity >= 0), mean_weight_g REAL,
  destination_unit_id TEXT REFERENCES production_units(id), reason TEXT, recorded_by TEXT REFERENCES users(id), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS biomass_samples (
  id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL REFERENCES production_cycles(id), sampled_at TEXT NOT NULL,
  sample_count INTEGER NOT NULL CHECK(sample_count > 0), mean_weight_g REAL NOT NULL CHECK(mean_weight_g >= 0),
  method TEXT, recorded_by TEXT REFERENCES users(id), notes TEXT
);
CREATE TABLE IF NOT EXISTS water_parameters (
  id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT,
  canonical_unit TEXT NOT NULL, measurement_method TEXT
);
CREATE TABLE IF NOT EXISTS water_observations (
  id TEXT PRIMARY KEY, unit_id TEXT NOT NULL REFERENCES production_units(id), cycle_id TEXT REFERENCES production_cycles(id),
  parameter_id TEXT NOT NULL REFERENCES water_parameters(id), measured_at TEXT NOT NULL,
  value REAL NOT NULL, unit TEXT NOT NULL, depth_m REAL, instrument_id TEXT, calibration_due_at TEXT,
  recorded_by TEXT REFERENCES users(id), source TEXT NOT NULL DEFAULT 'manual'
);
CREATE TABLE IF NOT EXISTS reference_sources (
  id TEXT PRIMARY KEY, citation TEXT NOT NULL, publisher TEXT, publication_year INTEGER,
  url TEXT, accessed_at TEXT, notes TEXT
);
CREATE TABLE IF NOT EXISTS biological_reference_values (
  id TEXT PRIMARY KEY, species_id TEXT REFERENCES species(id), life_stage_id TEXT REFERENCES life_stages(id),
  system_type TEXT, parameter_id TEXT REFERENCES water_parameters(id), metric_code TEXT NOT NULL,
  lower_value REAL, upper_value REAL, optimum_value REAL, unit TEXT NOT NULL,
  source_id TEXT REFERENCES reference_sources(id), evidence_grade TEXT NOT NULL
    CHECK(evidence_grade IN ('peer_reviewed','standard','extension','industry_practice','trial_required','unverified')),
  geography TEXT, salinity_min_ppt REAL, salinity_max_ppt REAL, temperature_min_c REAL, temperature_max_c REAL,
  reviewed_by TEXT, reviewed_at TEXT, version INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS feed_ingredients (
  id TEXT PRIMARY KEY, name_en TEXT NOT NULL, name_ar TEXT, category TEXT NOT NULL,
  default_moisture_pct REAL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS ingredient_analyses (
  id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), analysis_date TEXT NOT NULL,
  basis TEXT NOT NULL CHECK(basis IN ('as_fed','dry_matter')), lab_name TEXT, source_id TEXT REFERENCES reference_sources(id),
  crude_protein_pct REAL, crude_lipid_pct REAL, crude_fiber_pct REAL, ash_pct REAL, moisture_pct REAL,
  gross_energy_mj_kg REAL, digestible_energy_mj_kg REAL, lysine_pct REAL, methionine_pct REAL,
  calcium_pct REAL, available_phosphorus_pct REAL, notes TEXT,
  CHECK(crude_protein_pct IS NULL OR crude_protein_pct BETWEEN 0 AND 100),
  CHECK(moisture_pct IS NULL OR moisture_pct BETWEEN 0 AND 100)
);
CREATE TABLE IF NOT EXISTS ingredient_prices (
  id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), price_date TEXT NOT NULL,
  currency TEXT NOT NULL, price_per_kg REAL NOT NULL CHECK(price_per_kg >= 0), supplier TEXT,
  landed_cost_included INTEGER NOT NULL DEFAULT 0 CHECK(landed_cost_included IN (0,1))
);
CREATE TABLE IF NOT EXISTS feed_formulas (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), name TEXT NOT NULL,
  species_id TEXT REFERENCES species(id), life_stage_id TEXT REFERENCES life_stages(id), target_system TEXT,
  version INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','validated','approved','retired')),
  created_at TEXT NOT NULL, created_by TEXT REFERENCES users(id), UNIQUE(organization_id,name,version)
);
CREATE TABLE IF NOT EXISTS formula_lines (
  id TEXT PRIMARY KEY, formula_id TEXT NOT NULL REFERENCES feed_formulas(id) ON DELETE CASCADE,
  ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), inclusion_pct REAL NOT NULL CHECK(inclusion_pct >= 0 AND inclusion_pct <= 100),
  analysis_id TEXT REFERENCES ingredient_analyses(id), price_id TEXT REFERENCES ingredient_prices(id), UNIQUE(formula_id,ingredient_id)
);
CREATE TABLE IF NOT EXISTS solver_runs (
  id TEXT PRIMARY KEY, formula_id TEXT NOT NULL REFERENCES feed_formulas(id), solver_name TEXT NOT NULL,
  solver_version TEXT NOT NULL, model_hash TEXT NOT NULL, status TEXT NOT NULL,
  objective_value REAL, currency TEXT, constraints_json TEXT NOT NULL, result_json TEXT NOT NULL,
  created_at TEXT NOT NULL, warning_json TEXT
);
CREATE TABLE IF NOT EXISTS feed_lots (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), product_name TEXT NOT NULL,
  formula_id TEXT REFERENCES feed_formulas(id), lot_code TEXT NOT NULL, manufactured_at TEXT,
  expiry_at TEXT, quantity_kg REAL NOT NULL CHECK(quantity_kg >= 0), moisture_pct REAL,
  pellet_diameter_mm REAL, floatability_test TEXT, water_stability_minutes REAL, qc_status TEXT NOT NULL DEFAULT 'pending'
);
CREATE TABLE IF NOT EXISTS feed_events (
  id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL REFERENCES production_cycles(id), feed_lot_id TEXT REFERENCES feed_lots(id),
  fed_at TEXT NOT NULL, quantity_kg REAL NOT NULL CHECK(quantity_kg >= 0), feeding_method TEXT,
  recorded_by TEXT REFERENCES users(id), notes TEXT
);
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id), cycle_id TEXT REFERENCES production_cycles(id),
  category TEXT NOT NULL, amount REAL NOT NULL CHECK(amount >= 0), currency TEXT NOT NULL,
  occurred_at TEXT NOT NULL, supplier TEXT, reference_no TEXT, notes TEXT
);
CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL REFERENCES production_cycles(id), sold_at TEXT NOT NULL,
  quantity_kg REAL NOT NULL CHECK(quantity_kg >= 0), unit_price REAL NOT NULL CHECK(unit_price >= 0),
  currency TEXT NOT NULL, buyer TEXT, grade TEXT
);
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), actor_id TEXT REFERENCES users(id),
  entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, action TEXT NOT NULL,
  occurred_at TEXT NOT NULL, before_json TEXT, after_json TEXT, device_id TEXT
);
CREATE INDEX IF NOT EXISTS idx_cycles_site_status ON production_cycles(site_id,status);
CREATE INDEX IF NOT EXISTS idx_stock_events_cycle_time ON stock_events(cycle_id,event_at);
CREATE INDEX IF NOT EXISTS idx_water_obs_unit_time ON water_observations(unit_id,measured_at);
CREATE INDEX IF NOT EXISTS idx_biomass_cycle_time ON biomass_samples(cycle_id,sampled_at);
CREATE INDEX IF NOT EXISTS idx_feed_events_cycle_time ON feed_events(cycle_id,fed_at);
CREATE INDEX IF NOT EXISTS idx_expenses_site_date ON expenses(site_id,occurred_at);

-- Hatchery and nursery traceability
CREATE TABLE IF NOT EXISTS broodstock_groups (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id), species_id TEXT NOT NULL REFERENCES species(id),
  group_name TEXT NOT NULL, female_count INTEGER, male_count INTEGER, origin TEXT, health_status TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS spawning_batches (
  id TEXT PRIMARY KEY, broodstock_group_id TEXT NOT NULL REFERENCES broodstock_groups(id), batch_code TEXT NOT NULL,
  spawned_at TEXT, egg_count INTEGER, fertilized_egg_count INTEGER, hatch_count INTEGER,
  incubation_temperature_c REAL, status TEXT NOT NULL DEFAULT 'open', notes TEXT
);
CREATE TABLE IF NOT EXISTS hatchery_batches (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id), species_id TEXT NOT NULL REFERENCES species(id),
  spawning_batch_id TEXT REFERENCES spawning_batches(id), batch_code TEXT NOT NULL, stage TEXT NOT NULL,
  start_at TEXT NOT NULL, initial_count INTEGER, current_estimated_count INTEGER,
  mean_weight_g REAL, destination_unit_id TEXT REFERENCES production_units(id), status TEXT NOT NULL DEFAULT 'active', notes TEXT
);
CREATE TABLE IF NOT EXISTS hatchery_batch_events (
  id TEXT PRIMARY KEY, batch_id TEXT NOT NULL REFERENCES hatchery_batches(id), event_type TEXT NOT NULL,
  occurred_at TEXT NOT NULL, quantity INTEGER, mean_weight_g REAL, treatment_or_action TEXT,
  recorded_by TEXT REFERENCES users(id), notes TEXT
);

-- Feed mill production and quality traceability
CREATE TABLE IF NOT EXISTS feed_mill_batches (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), formula_id TEXT REFERENCES feed_formulas(id),
  batch_code TEXT NOT NULL, production_line TEXT, started_at TEXT, finished_at TEXT,
  target_quantity_kg REAL, actual_quantity_kg REAL, operator_id TEXT REFERENCES users(id), status TEXT NOT NULL DEFAULT 'planned'
);
CREATE TABLE IF NOT EXISTS feed_mill_process_samples (
  id TEXT PRIMARY KEY, mill_batch_id TEXT NOT NULL REFERENCES feed_mill_batches(id), sampled_at TEXT NOT NULL,
  process_stage TEXT NOT NULL, moisture_pct REAL, temperature_c REAL, pressure_bar REAL,
  screw_speed_rpm REAL, throughput_kg_h REAL, energy_kwh REAL, notes TEXT
);
CREATE TABLE IF NOT EXISTS feed_quality_samples (
  id TEXT PRIMARY KEY, feed_lot_id TEXT NOT NULL REFERENCES feed_lots(id), sampled_at TEXT NOT NULL,
  test_code TEXT NOT NULL, result_value REAL, result_unit TEXT, method TEXT, pass_fail TEXT,
  lab_or_operator TEXT, notes TEXT
);

-- Stock and raw-material traceability
CREATE TABLE IF NOT EXISTS inventory_items (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), item_type TEXT NOT NULL,
  ingredient_id TEXT REFERENCES feed_ingredients(id), item_name TEXT NOT NULL, base_unit TEXT NOT NULL,
  reorder_level REAL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY, item_id TEXT NOT NULL REFERENCES inventory_items(id), site_id TEXT REFERENCES sites(id),
  occurred_at TEXT NOT NULL, movement_type TEXT NOT NULL CHECK(movement_type IN ('receipt','issue','transfer_in','transfer_out','adjustment','waste')),
  quantity REAL NOT NULL, unit_cost REAL, currency TEXT, lot_code TEXT, reference_type TEXT, reference_id TEXT,
  recorded_by TEXT REFERENCES users(id), notes TEXT
);
CREATE INDEX IF NOT EXISTS idx_hatchery_batch_events_time ON hatchery_batch_events(batch_id,occurred_at);
CREATE INDEX IF NOT EXISTS idx_mill_process_batch_time ON feed_mill_process_samples(mill_batch_id,sampled_at);
CREATE INDEX IF NOT EXISTS idx_inventory_item_time ON inventory_movements(item_id,occurred_at);

-- Feed management extension: commercial products, traceable lots and feeding performance
CREATE TABLE IF NOT EXISTS feed_products (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), product_name TEXT NOT NULL,
  manufacturer TEXT, target_species_id TEXT REFERENCES species(id), life_stage_id TEXT REFERENCES life_stages(id),
  physical_form TEXT NOT NULL CHECK(physical_form IN ('floating','sinking','slow_sinking','unknown')),
  pellet_diameter_mm REAL CHECK(pellet_diameter_mm IS NULL OR pellet_diameter_mm >= 0),
  nutrient_source TEXT NOT NULL DEFAULT 'not_specified', notes TEXT
);
CREATE TABLE IF NOT EXISTS feed_product_analyses (
  id TEXT PRIMARY KEY, feed_product_id TEXT NOT NULL REFERENCES feed_products(id), analyzed_at TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK(source_type IN ('manufacturer','laboratory','estimated','other')),
  laboratory_or_supplier TEXT, crude_protein_pct REAL, crude_lipid_pct REAL, crude_fiber_pct REAL,
  ash_pct REAL, moisture_pct REAL, digestible_energy_mcal_kg REAL,
  pellet_diameter_mm REAL, water_stability_minutes REAL, floatability_pct REAL,
  report_reference TEXT, notes TEXT,
  CHECK(crude_protein_pct IS NULL OR crude_protein_pct BETWEEN 0 AND 100),
  CHECK(crude_lipid_pct IS NULL OR crude_lipid_pct BETWEEN 0 AND 100),
  CHECK(moisture_pct IS NULL OR moisture_pct BETWEEN 0 AND 100)
);
CREATE TABLE IF NOT EXISTS feed_lot_receipts (
  id TEXT PRIMARY KEY, feed_product_id TEXT NOT NULL REFERENCES feed_products(id), lot_code TEXT NOT NULL,
  manufactured_at TEXT NOT NULL, expiry_at TEXT, received_at TEXT NOT NULL,
  quantity_kg REAL NOT NULL CHECK(quantity_kg > 0), price_per_kg REAL NOT NULL CHECK(price_per_kg >= 0),
  currency TEXT NOT NULL, supplier TEXT, analysis_id TEXT REFERENCES feed_product_analyses(id),
  UNIQUE(feed_product_id,lot_code), CHECK(expiry_at IS NULL OR expiry_at >= manufactured_at)
);
CREATE TABLE IF NOT EXISTS feeding_records (
  id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL REFERENCES production_cycles(id), feed_lot_receipt_id TEXT NOT NULL REFERENCES feed_lot_receipts(id),
  fed_at TEXT NOT NULL, biomass_kg REAL CHECK(biomass_kg IS NULL OR biomass_kg >= 0),
  mean_weight_g REAL CHECK(mean_weight_g IS NULL OR mean_weight_g >= 0), feeding_rate_pct REAL CHECK(feeding_rate_pct IS NULL OR feeding_rate_pct BETWEEN 0 AND 100),
  planned_quantity_kg REAL CHECK(planned_quantity_kg IS NULL OR planned_quantity_kg >= 0),
  actual_quantity_kg REAL NOT NULL CHECK(actual_quantity_kg > 0), uneaten_quantity_kg REAL,
  meals_count INTEGER NOT NULL CHECK(meals_count > 0), feeding_method TEXT, recorded_by TEXT REFERENCES users(id), notes TEXT,
  CHECK(uneaten_quantity_kg IS NULL OR (uneaten_quantity_kg >= 0 AND uneaten_quantity_kg <= actual_quantity_kg))
);
CREATE INDEX IF NOT EXISTS idx_feeding_records_cycle_date ON feeding_records(cycle_id,fed_at);
CREATE INDEX IF NOT EXISTS idx_feed_lot_receipts_product ON feed_lot_receipts(feed_product_id,lot_code);

-- Feed ingredient and formulation engineering (0.7.0)
CREATE TABLE IF NOT EXISTS feed_ingredients (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), ingredient_name TEXT NOT NULL,
  category TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), notes TEXT
);
CREATE TABLE IF NOT EXISTS feed_ingredient_analyses (
  id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), analyzed_at TEXT NOT NULL,
  analysis_basis TEXT NOT NULL CHECK(analysis_basis IN ('as_fed','dry_matter')),
  source_type TEXT NOT NULL CHECK(source_type IN ('laboratory','supplier','published_reference','estimated','other')),
  supplier_or_lab TEXT, crude_protein_pct REAL, crude_lipid_pct REAL, crude_fiber_pct REAL,
  ash_pct REAL, moisture_pct REAL, digestible_energy_mcal_kg REAL, lysine_pct REAL,
  methionine_pct REAL, calcium_pct REAL, available_phosphorus_pct REAL, report_reference TEXT,
  CHECK(moisture_pct IS NULL OR moisture_pct BETWEEN 0 AND 100)
);
CREATE TABLE IF NOT EXISTS feed_ingredient_prices (
  id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), supplier TEXT,
  quoted_at TEXT NOT NULL, currency TEXT NOT NULL, price_per_kg REAL NOT NULL CHECK(price_per_kg >= 0),
  freight_per_kg REAL NOT NULL DEFAULT 0 CHECK(freight_per_kg >= 0), other_landed_cost_per_kg REAL NOT NULL DEFAULT 0 CHECK(other_landed_cost_per_kg >= 0),
  valid_until TEXT, source_reference TEXT
);
CREATE TABLE IF NOT EXISTS feed_formulations (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id), formulation_name TEXT NOT NULL,
  target_species_id TEXT REFERENCES species(id), life_stage_id TEXT REFERENCES life_stages(id), version INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('draft','optimized','reviewed','approved','rejected','superseded')),
  currency TEXT NOT NULL, objective_cost_per_kg REAL, solver_status TEXT, created_at TEXT NOT NULL,
  approved_at TEXT, approved_by TEXT REFERENCES users(id), assumptions_json TEXT, UNIQUE(organization_id,formulation_name,version)
);
CREATE TABLE IF NOT EXISTS feed_formulation_lines (
  id TEXT PRIMARY KEY, formulation_id TEXT NOT NULL REFERENCES feed_formulations(id) ON DELETE CASCADE,
  ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), inclusion_pct REAL NOT NULL CHECK(inclusion_pct >= 0 AND inclusion_pct <= 100),
  unit_cost_per_kg REAL NOT NULL CHECK(unit_cost_per_kg >= 0), analysis_id TEXT REFERENCES feed_ingredient_analyses(id)
);
CREATE TABLE IF NOT EXISTS feed_formulation_constraints (
  id TEXT PRIMARY KEY, formulation_id TEXT NOT NULL REFERENCES feed_formulations(id) ON DELETE CASCADE,
  nutrient_code TEXT NOT NULL, minimum_value REAL, maximum_value REAL,
  CHECK(minimum_value IS NOT NULL OR maximum_value IS NOT NULL),
  CHECK(minimum_value IS NULL OR maximum_value IS NULL OR minimum_value <= maximum_value)
);
CREATE INDEX IF NOT EXISTS idx_ingredient_analysis_date ON feed_ingredient_analyses(ingredient_id,analyzed_at);
CREATE INDEX IF NOT EXISTS idx_ingredient_price_date ON feed_ingredient_prices(ingredient_id,quoted_at);
CREATE INDEX IF NOT EXISTS idx_formulation_version ON feed_formulations(organization_id,formulation_name,version);


-- Immutable solver run snapshots (0.8.0)
CREATE TABLE IF NOT EXISTS feed_formulation_solver_runs (
  id TEXT PRIMARY KEY, formulation_id TEXT REFERENCES feed_formulations(id) ON DELETE SET NULL,
  run_at TEXT NOT NULL, solver_name TEXT NOT NULL, solver_version TEXT, solver_status TEXT NOT NULL,
  objective_code TEXT NOT NULL DEFAULT 'raw_material_cost', objective_value REAL, currency TEXT,
  input_snapshot_json TEXT NOT NULL, result_snapshot_json TEXT NOT NULL,
  created_by TEXT REFERENCES users(id), notes TEXT
);
CREATE INDEX IF NOT EXISTS idx_formulation_solver_runs_date ON feed_formulation_solver_runs(run_at);

-- Feed mill manufacturing, twin-screw extrusion and pellet QC (0.9.0)
CREATE TABLE IF NOT EXISTS mill_cost_runs (
  id TEXT PRIMARY KEY, run_at TEXT NOT NULL, currency TEXT NOT NULL,
  batch_input_kg REAL NOT NULL CHECK(batch_input_kg > 0), yield_pct REAL NOT NULL CHECK(yield_pct > 0 AND yield_pct <= 100),
  raw_material_cost_per_kg REAL NOT NULL CHECK(raw_material_cost_per_kg >= 0),
  energy_kwh_per_ton REAL NOT NULL DEFAULT 0 CHECK(energy_kwh_per_ton >= 0), electricity_price_per_kwh REAL NOT NULL DEFAULT 0 CHECK(electricity_price_per_kwh >= 0),
  labor_cost_per_ton REAL NOT NULL DEFAULT 0 CHECK(labor_cost_per_ton >= 0), maintenance_cost_per_ton REAL NOT NULL DEFAULT 0 CHECK(maintenance_cost_per_ton >= 0),
  overhead_cost_per_ton REAL NOT NULL DEFAULT 0 CHECK(overhead_cost_per_ton >= 0), packaging_cost_per_kg REAL NOT NULL DEFAULT 0 CHECK(packaging_cost_per_kg >= 0),
  additive_cost_per_kg REAL NOT NULL DEFAULT 0 CHECK(additive_cost_per_kg >= 0), result_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS twin_screw_extrusion_runs (
  id TEXT PRIMARY KEY, run_code TEXT NOT NULL, run_date TEXT NOT NULL, line_name TEXT NOT NULL,
  screw_type TEXT NOT NULL CHECK(screw_type = 'twin_screw'), operator_name TEXT NOT NULL, feed_product TEXT NOT NULL,
  feed_rate_kg_h REAL, screw_speed_rpm REAL, main_drive_load_pct REAL, conditioner_moisture_pct REAL,
  conditioner_temp_c REAL, barrel_zone1_temp_c REAL, barrel_zone2_temp_c REAL, barrel_zone3_temp_c REAL,
  die_temp_c REAL, die_pressure_bar REAL, dryer_temp_c REAL, dryer_residence_min REAL, coating_rate_pct REAL,
  parameter_references_json TEXT, deviations_json TEXT, reference_basis TEXT, notes TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pellet_qc_samples (
  id TEXT PRIMARY KEY, sample_code TEXT NOT NULL, sampled_at TEXT NOT NULL,
  extrusion_run_id TEXT NOT NULL REFERENCES twin_screw_extrusion_runs(id), product_name TEXT NOT NULL, method TEXT NOT NULL,
  moisture_pct REAL, pellet_diameter_mm REAL, bulk_density_kg_m3 REAL, pdi_pct REAL, water_stability_min REAL,
  floatability_pct REAL, fines_pct REAL, targets_json TEXT, checks_json TEXT, all_targets_pass INTEGER,
  lab_or_operator TEXT, notes TEXT, created_at TEXT NOT NULL,
  CHECK(moisture_pct IS NULL OR moisture_pct BETWEEN 0 AND 100),
  CHECK(pdi_pct IS NULL OR pdi_pct BETWEEN 0 AND 100),
  CHECK(floatability_pct IS NULL OR floatability_pct BETWEEN 0 AND 100),
  CHECK(fines_pct IS NULL OR fines_pct BETWEEN 0 AND 100)
);
CREATE INDEX IF NOT EXISTS idx_twin_screw_runs_date ON twin_screw_extrusion_runs(run_date);
CREATE INDEX IF NOT EXISTS idx_pellet_qc_run_date ON pellet_qc_samples(extrusion_run_id,sampled_at);

-- Shift-level OEE and energy intensity (0.10.0)
CREATE TABLE IF NOT EXISTS mill_shift_reports (
  id TEXT PRIMARY KEY, run_code TEXT NOT NULL, line_name TEXT NOT NULL, shift_date TEXT NOT NULL,
  shift_minutes REAL NOT NULL CHECK(shift_minutes > 0), planned_stop_minutes REAL NOT NULL DEFAULT 0 CHECK(planned_stop_minutes >= 0),
  unplanned_downtime_minutes REAL NOT NULL DEFAULT 0 CHECK(unplanned_downtime_minutes >= 0), rated_kg_per_hour REAL NOT NULL CHECK(rated_kg_per_hour > 0),
  total_produced_kg REAL NOT NULL CHECK(total_produced_kg >= 0), good_product_kg REAL NOT NULL CHECK(good_product_kg >= 0 AND good_product_kg <= total_produced_kg),
  scrap_kg REAL NOT NULL DEFAULT 0 CHECK(scrap_kg >= 0 AND scrap_kg <= total_produced_kg - good_product_kg), energy_kwh REAL CHECK(energy_kwh IS NULL OR energy_kwh >= 0),
  availability_pct REAL, performance_pct REAL, quality_pct REAL, oee_pct REAL, energy_kwh_per_ton REAL, flags_json TEXT,
  notes TEXT, created_at TEXT NOT NULL,
  CHECK(planned_stop_minutes < shift_minutes),
  CHECK(unplanned_downtime_minutes <= shift_minutes - planned_stop_minutes)
);
CREATE INDEX IF NOT EXISTS idx_mill_shift_reports_date ON mill_shift_reports(shift_date,line_name);


-- Raw-material lot control and finished-feed production traceability (0.11.0)
CREATE TABLE IF NOT EXISTS raw_material_lots (
  id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id), lot_code TEXT NOT NULL,
  supplier_name TEXT, received_at TEXT NOT NULL, expiry_date TEXT, received_qty_kg REAL NOT NULL CHECK(received_qty_kg > 0),
  available_qty_kg REAL NOT NULL CHECK(available_qty_kg >= 0 AND available_qty_kg <= received_qty_kg),
  unit_cost_per_kg REAL NOT NULL CHECK(unit_cost_per_kg >= 0), currency TEXT NOT NULL, certificate_reference TEXT, notes TEXT, created_at TEXT NOT NULL,
  UNIQUE(ingredient_id,lot_code), CHECK(expiry_date IS NULL OR expiry_date >= received_at)
);
CREATE TABLE IF NOT EXISTS feed_production_batches (
  id TEXT PRIMARY KEY, batch_code TEXT NOT NULL UNIQUE, product_name TEXT NOT NULL, production_date TEXT NOT NULL,
  input_kg REAL NOT NULL CHECK(input_kg > 0), yield_pct REAL NOT NULL CHECK(yield_pct > 0 AND yield_pct <= 100),
  saleable_output_kg REAL NOT NULL CHECK(saleable_output_kg > 0), finished_lot_code TEXT NOT NULL UNIQUE,
  extrusion_run_id TEXT REFERENCES twin_screw_extrusion_runs(id), currency TEXT NOT NULL, raw_material_cost REAL NOT NULL CHECK(raw_material_cost >= 0),
  raw_material_cost_per_saleable_kg REAL NOT NULL CHECK(raw_material_cost_per_saleable_kg >= 0), notes TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS feed_production_batch_lines (
  id TEXT PRIMARY KEY, batch_id TEXT NOT NULL REFERENCES feed_production_batches(id) ON DELETE CASCADE,
  raw_material_lot_id TEXT NOT NULL REFERENCES raw_material_lots(id), ingredient_id TEXT NOT NULL REFERENCES feed_ingredients(id),
  inclusion_pct REAL NOT NULL CHECK(inclusion_pct > 0 AND inclusion_pct <= 100), consumed_kg REAL NOT NULL CHECK(consumed_kg > 0),
  unit_cost_per_kg REAL NOT NULL CHECK(unit_cost_per_kg >= 0), line_cost REAL NOT NULL CHECK(line_cost >= 0),
  UNIQUE(batch_id,raw_material_lot_id)
);
CREATE INDEX IF NOT EXISTS idx_raw_material_lots_balance ON raw_material_lots(ingredient_id,available_qty_kg,expiry_date);
CREATE INDEX IF NOT EXISTS idx_feed_production_batches_date ON feed_production_batches(production_date);
CREATE INDEX IF NOT EXISTS idx_feed_production_batch_lines_lot ON feed_production_batch_lines(raw_material_lot_id);
