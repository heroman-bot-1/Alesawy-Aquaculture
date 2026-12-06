/** Species-specific starter profile. Reference values are stage-scoped, not universal limits. */
export const sandfishProfile = {
  id: 'holothuria-scabra',
  scientificName: 'Holothuria scabra',
  commonNameEn: 'Sandfish sea cucumber',
  commonNameAr: 'خيار البحر الرملي',
  taxonGroup: 'other',
  waterType: 'marine',
  feedingMode: 'deposit_feeder',
  cultureStages: ['broodstock', 'egg_incubation', 'auricularia', 'doliolaria', 'pentactula', 'early_juvenile', 'nursery', 'growout'],
  monitoredParameters: [
    { code: 'temperature', ar: 'درجة حرارة الماء', unit: '°C', reference: '26–30', stage: 'larval_rearing', evidence: 'extension', note: 'SEAFDEC/AQD hatchery operating range for sandfish larvae.' },
    { code: 'salinity', ar: 'الملوحة', unit: 'ppt', reference: '28–33', stage: 'larval_rearing', evidence: 'extension', note: 'Filtered seawater used for sandfish larval rearing.' },
    { code: 'egg_density', ar: 'كثافة البيض', unit: 'egg/L', reference: '<500', stage: 'egg_incubation', evidence: 'extension', note: 'Upper guidance in the SEAFDEC/AQD manual; actual loading depends on tank and aeration.' },
    { code: 'temperature_incubation', ar: 'حرارة تحضين البيض', unit: '°C', reference: '27–29', stage: 'egg_incubation', evidence: 'extension', note: 'Optimal incubation range stated in the 2022 hatchery manual.' },
    { code: 'water_exchange', ar: 'تغيير مياه أحواض اليرقات', unit: '% / 2 days', reference: '20–30', stage: 'larval_rearing', evidence: 'extension', note: 'SEAFDEC/AQD public protocol; adjust to measured water quality and larval stage.' },
    { code: 'dissolved_oxygen', ar: 'الأكسجين الذائب', unit: 'mg/L', reference: 'monitor', stage: 'all', evidence: 'trial_required', note: 'Record continuously or at high frequency; no universal target is preloaded from the core sandfish hatchery manual.' },
    { code: 'pH', ar: 'الأس الهيدروجيني', unit: 'pH', reference: 'monitor', stage: 'all', evidence: 'trial_required', note: 'Track trend and source-water baseline; species/site-specific operating band must be validated.' },
    { code: 'ammonia', ar: 'الأمونيا الكلية / غير المتأينة', unit: 'mg/L', reference: 'monitor', stage: 'all', evidence: 'trial_required', note: 'Record TAN and calculate NH3 only with temperature, pH and salinity context.' },
    { code: 'nitrite', ar: 'النتريت', unit: 'mg/L', reference: 'monitor', stage: 'all', evidence: 'trial_required', note: 'Trend parameter; validate local action thresholds.' },
    { code: 'sediment_grain_size', ar: 'حجم حبيبات الرواسب', unit: 'µm', reference: 'site_assessment', stage: 'nursery_growout', evidence: 'peer_reviewed', note: 'Substrate texture is a key habitat/feeding variable; record grain-size distribution, not just a single label.' },
    { code: 'sediment_organic_matter', ar: 'المادة العضوية في الرواسب', unit: '% dry weight', reference: 'site_assessment', stage: 'nursery_growout', evidence: 'trial_required', note: 'Measure with a stated laboratory method; interpret alongside sediment texture and water exchange.' },
    { code: 'water_depth', ar: 'عمق المياه', unit: 'm', reference: 'site_assessment', stage: 'nursery_growout', evidence: 'trial_required', note: 'Log depth and tidal range for each pen/pond; do not apply a universal depth target.' },
    { code: 'current_velocity', ar: 'سرعة التيار', unit: 'm/s', reference: 'site_assessment', stage: 'nursery_growout', evidence: 'trial_required', note: 'Assess flow and flushing while avoiding excessive exposure or sediment disturbance.' }
  ],
  hatcheryProtocol: {
    seawater: 'Filtered and UV-treated marine water',
    larvalFeed: ['Chaetoceros calcitrans (auricularia)', 'Spirulina-coated settlement plates (doliolaria)', 'Navicula slurry (pentactula)'],
    nurseryTransfer: 'Early juveniles about 4–10 mm and 30–45 days old; SEAFDEC protocol example, not a guaranteed universal threshold.',
    notes: 'Sandfish is a tropical deposit feeder. Nursery and grow-out require suitable benthic substrate and natural/detrital food; do not manage it as a pelagic finfish.'
  },
  references: [
    { citation: 'Altamirano, J.P. & Rodriguez, J.C. Jr. (2022). Hatchery Production of Sea Cucumbers (Sandfish Holothuria scabra). SEAFDEC/AQD Aquaculture Extension Manual No. 69.', url: 'https://repository.seafdec.org.ph/handle/20.500.12066/7026', year: 2022 },
    { citation: 'SEAFDEC/AQD. Farming Sea Cucumber: Sandfish hatchery, larval rearing and nursery guidance.', url: 'https://www.seafdec.org.ph/sea-cucumber/', year: null },
    { citation: 'Hanny et al. (2020). Water Quality Assessment and Monitoring of Closed Rearing System of the Sea Cucumber Holothuria scabra. ASEAN Journal on Science and Technology for Development 37(2).', url: 'https://doi.org/10.29037/ajstd.624', year: 2020 }
  ]
};

export function getSandfishParameter(code) {
  return sandfishProfile.monitoredParameters.find(p => p.code === code) ?? null;
}
