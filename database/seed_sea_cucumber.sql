-- Seed profile: Sandfish sea cucumber (Holothuria scabra).
-- Reference values are explicitly scoped to the life stage and system; NULL is intentional where no validated universal target is supplied.
PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO species (id, scientific_name, common_name_en, common_name_ar, taxon_group, water_compatibility, reference_status)
VALUES
('sp-oreochromis-niloticus','Oreochromis niloticus','Nile tilapia','بلطي نيلي','finfish','freshwater','seeded_catalog'),
('sp-cyprinus-carpio','Cyprinus carpio','Common carp','كارب عادي','finfish','freshwater','seeded_catalog'),
('sp-ctenopharyngodon-idella','Ctenopharyngodon idella','Grass carp','كارب حشائش','finfish','freshwater','seeded_catalog'),
('sp-hypophthalmichthys-molitrix','Hypophthalmichthys molitrix','Silver carp','كارب فضي','finfish','freshwater','seeded_catalog'),
('sp-clarias-gariepinus','Clarias gariepinus','African catfish','قرموط أفريقي','finfish','freshwater','seeded_catalog'),
('sp-ictalurus-punctatus','Ictalurus punctatus','Channel catfish','قرموط أمريكي','finfish','freshwater','seeded_catalog'),
('sp-pangasianodon-hypophthalmus','Pangasianodon hypophthalmus','Striped catfish','باسا (بنجاسيوس)','finfish','freshwater','seeded_catalog'),
('sp-oncorhynchus-mykiss','Oncorhynchus mykiss','Rainbow trout','سلمون قزح (تراوت)','finfish','freshwater','seeded_catalog'),
('sp-acipenseridae','Acipenseridae spp.','Sturgeon','حفش','finfish','freshwater','seeded_catalog'),
('sp-anguilla','Anguilla spp.','Eel','ثعبان الماء','finfish','freshwater','seeded_catalog'),
('sp-macrobrachium-rosenbergii','Macrobrachium rosenbergii','Giant freshwater prawn','جمبري المياه العذبة (العملاق)','shrimp','freshwater','seeded_catalog'),
('sp-dicentrarchus-labrax','Dicentrarchus labrax','European seabass','قاروص أوروبي','finfish','marine','seeded_catalog'),
('sp-lates-calcarifer','Lates calcarifer','Asian seabass','قاروص آسيوي (باراموندي)','finfish','marine','seeded_catalog'),
('sp-sparus-aurata','Sparus aurata','Gilthead seabream','دنيس','finfish','marine','seeded_catalog'),
('sp-argyrosomus-regius','Argyrosomus regius','Meagre','ميجر','finfish','marine','seeded_catalog'),
('sp-epinephelus','Epinephelus spp.','Grouper','هامور','finfish','marine','seeded_catalog'),
('sp-rachycentron-canadum','Rachycentron canadum','Cobia','كوبيا','finfish','marine','seeded_catalog'),
('sp-salmo-salar','Salmo salar','Atlantic salmon','سلمون أطلسي','finfish','marine','seeded_catalog'),
('sp-mugil-cephalus','Mugil cephalus','Grey mullet','بوري','finfish','brackish','seeded_catalog'),
('sp-siganus','Siganus spp.','Rabbitfish','سيجان','finfish','marine','seeded_catalog'),
('sp-litopenaeus-vannamei','Litopenaeus vannamei','Whiteleg shrimp','جمبري فانامي','shrimp','marine','seeded_catalog'),
('sp-penaeus-monodon','Penaeus monodon','Black tiger shrimp','جمبري ببوي (مونودون)','shrimp','marine','seeded_catalog'),
('sp-panulirus','Panulirus spp.','Spiny lobster','استاكوزا','other','marine','seeded_catalog'),
('sp-scylla-serrata','Scylla serrata','Mud crab','سلطعون الطين','other','brackish','seeded_catalog'),
('sp-holothuria-scabra','Holothuria scabra','Sandfish sea cucumber','خيار البحر الرملي','other','marine','seeded_catalog');

INSERT OR IGNORE INTO life_stages (id,species_id,name,min_weight_g,max_weight_g,description) VALUES
('hs-broodstock','sp-holothuria-scabra','Broodstock',200,NULL,'Mature broodstock; SEAFDEC manual example selects healthy adults typically above 200 g.'),
('hs-egg','sp-holothuria-scabra','Egg / incubation',NULL,NULL,'Fertilized eggs and embryonic development.'),
('hs-auricularia','sp-holothuria-scabra','Auricularia larva',NULL,NULL,'Planktonic feeding larval stage.'),
('hs-doliolaria','sp-holothuria-scabra','Doliolaria larva',NULL,NULL,'Transitional larval stage; settlement preparation.'),
('hs-pentactula','sp-holothuria-scabra','Pentactula',NULL,NULL,'Settlement and metamorphosis stage.'),
('hs-early-juvenile','sp-holothuria-scabra','Early juvenile',NULL,NULL,'Post-metamorphic juvenile; SEAFDEC example 4–10 mm at about 30–45 days.'),
('hs-nursery','sp-holothuria-scabra','Nursery',NULL,NULL,'Benthic nursery in suitable marine substrate / hapa / pen.'),
('hs-growout','sp-holothuria-scabra','Grow-out',NULL,NULL,'Benthic grow-out; deposit-feeding ecology and sediment quality are central.');

INSERT OR IGNORE INTO water_parameters (id,code,name_en,name_ar,canonical_unit,measurement_method) VALUES
('wp-temp','temperature','Water temperature','درجة حرارة الماء','°C','Calibrated thermometer / logger'),
('wp-salinity','salinity','Salinity','الملوحة','ppt','Refractometer or conductivity salinometer'),
('wp-do','dissolved_oxygen','Dissolved oxygen','الأكسجين الذائب','mg/L','Calibrated DO meter'),
('wp-ph','pH','pH','الأس الهيدروجيني','pH','Calibrated pH meter'),
('wp-tan','tan','Total ammonia nitrogen','الأمونيا الكلية','mg/L as N','Colorimetric kit or laboratory method'),
('wp-nh3','unionized_ammonia','Unionized ammonia nitrogen','الأمونيا غير المتأينة','mg/L as N','Calculated from TAN, temperature, pH and salinity'),
('wp-no2','nitrite','Nitrite','النتريت','mg/L as N','Colorimetric kit or laboratory method'),
('wp-turbidity','turbidity','Turbidity','العكارة','NTU','Turbidity meter'),
('wp-depth','water_depth','Water depth','عمق المياه','m','Staff gauge / depth sensor'),
('wp-current','current_velocity','Current velocity','سرعة التيار','m/s','Current meter'),
('wp-sed-grain','sediment_grain_size','Sediment grain size','حجم حبيبات الرواسب','µm','Sediment sieve / laser particle-size analysis'),
('wp-sed-om','sediment_organic_matter','Sediment organic matter','المادة العضوية في الرواسب','% dry weight','Validated laboratory method; record method and dry-weight basis');

INSERT OR IGNORE INTO reference_sources (id,citation,publisher,publication_year,url,accessed_at,notes) VALUES
('ref-seafdec-aem69','Altamirano, J.P. & Rodriguez, J.C. Jr. (2022). Hatchery Production of Sea Cucumbers (Sandfish Holothuria scabra). Aquaculture Extension Manual No. 69.','SEAFDEC Aquaculture Department',2022,'https://repository.seafdec.org.ph/handle/20.500.12066/7026','2026-12-06','Species-specific hatchery protocol. Do not generalize beyond H. scabra without review.'),
('ref-seafdec-web','Farming Sea Cucumber: Sandfish hatchery and nursery guidance.','SEAFDEC/AQD',NULL,'https://www.seafdec.org.ph/sea-cucumber/','2026-12-06','Public operational summary of H. scabra hatchery and nursery.'),
('ref-hanny-2020','Hanny et al. (2020). Water Quality Assessment and Monitoring of Closed Rearing System of the Sea Cucumber Holothuria scabra. ASEAN Journal on Science and Technology for Development 37(2).','ASEAN Journal on Science and Technology for Development',2020,'https://doi.org/10.29037/ajstd.624','2026-12-06','Supports monitoring suite; does not establish universal operating thresholds.');

-- Hatchery values directly stated by SEAFDEC/AQD for H. scabra.
INSERT OR IGNORE INTO biological_reference_values (id,species_id,life_stage_id,system_type,parameter_id,metric_code,lower_value,upper_value,optimum_value,unit,source_id,evidence_grade,geography,version) VALUES
('br-hs-larv-temp','sp-holothuria-scabra','hs-auricularia','marine_hatchery','wp-temp','water_temperature',26,30,NULL,'°C','ref-seafdec-web','extension','SEAFDEC/AQD protocol; tropical hatchery',1),
('br-hs-larv-sal','sp-holothuria-scabra','hs-auricularia','marine_hatchery','wp-salinity','salinity',28,33,NULL,'ppt','ref-seafdec-web','extension','SEAFDEC/AQD protocol; tropical hatchery',1),
('br-hs-egg-temp','sp-holothuria-scabra','hs-egg','marine_hatchery','wp-temp','incubation_temperature',27,29,NULL,'°C','ref-seafdec-aem69','extension','SEAFDEC/AQD protocol; tropical hatchery',1),
('br-hs-egg-density','sp-holothuria-scabra','hs-egg','marine_hatchery',NULL,'fertilized_egg_stocking_density',NULL,500,NULL,'egg/L','ref-seafdec-aem69','extension','SEAFDEC/AQD protocol; upper guidance, tank-dependent',1),
('br-hs-water-exchange','sp-holothuria-scabra','hs-auricularia','marine_hatchery',NULL,'water_exchange_per_2_days',20,30,NULL,'%','ref-seafdec-web','extension','SEAFDEC/AQD protocol; adjust to water quality and stage',1),
('br-hs-broodstock-size','sp-holothuria-scabra','hs-broodstock','marine_hatchery',NULL,'selected_broodstock_body_weight',200,NULL,NULL,'g','ref-seafdec-aem69','extension','SEAFDEC/AQD selection example; not a universal maturity threshold',1),
('br-hs-do-monitor','sp-holothuria-scabra',NULL,'marine_hatchery','wp-do','dissolved_oxygen_monitoring',NULL,NULL,NULL,'mg/L','ref-hanny-2020','trial_required','Monitor and validate site-specific action thresholds',1),
('br-hs-ph-monitor','sp-holothuria-scabra',NULL,'marine_hatchery','wp-ph','pH_monitoring',NULL,NULL,NULL,'pH','ref-hanny-2020','trial_required','Monitor and validate site-specific action thresholds',1),
('br-hs-tan-monitor','sp-holothuria-scabra',NULL,'marine_hatchery','wp-tan','TAN_monitoring',NULL,NULL,NULL,'mg/L as N','ref-hanny-2020','trial_required','Monitor and validate site-specific action thresholds',1),
('br-hs-sediment','sp-holothuria-scabra','hs-growout','marine_pond_or_pen','wp-sed-grain','sediment_particle_size_assessment',NULL,NULL,NULL,'µm','ref-seafdec-aem69','peer_reviewed','Record particle-size distribution; no single universal target encoded',1),
('br-hs-sed-om','sp-holothuria-scabra','hs-growout','marine_pond_or_pen','wp-sed-om','sediment_organic_matter_assessment',NULL,NULL,NULL,'% dry weight','ref-hanny-2020','trial_required','Measure with stated method and interpret with sediment texture',1);
