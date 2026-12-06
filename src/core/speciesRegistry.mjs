// Names retained from the supplied app's visible species selector; taxonomy normalized for the independent registry.
export const speciesRegistry = [
  ['بلطي نيلي','Nile tilapia','Oreochromis niloticus','finfish','freshwater'],
  ['كارب عادي','Common carp','Cyprinus carpio','finfish','freshwater'],
  ['كارب حشائش','Grass carp','Ctenopharyngodon idella','finfish','freshwater'],
  ['كارب فضي','Silver carp','Hypophthalmichthys molitrix','finfish','freshwater'],
  ['قرموط أفريقي','African catfish','Clarias gariepinus','finfish','freshwater'],
  ['قرموط أمريكي','Channel catfish','Ictalurus punctatus','finfish','freshwater'],
  ['باسا (بنجاسيوس)','Striped catfish','Pangasianodon hypophthalmus','finfish','freshwater'],
  ['سلمون قزح (تراوت)','Rainbow trout','Oncorhynchus mykiss','finfish','freshwater'],
  ['حفش','Sturgeon','Acipenseridae spp.','finfish','freshwater'],
  ['ثعبان الماء','Eel','Anguilla spp.','finfish','freshwater'],
  ['جمبري المياه العذبة (العملاق)','Giant freshwater prawn','Macrobrachium rosenbergii','shrimp','freshwater'],
  ['قاروص أوروبي','European seabass','Dicentrarchus labrax','finfish','marine'],
  ['قاروص آسيوي (باراموندي)','Asian seabass','Lates calcarifer','finfish','marine'],
  ['دنيس','Gilthead seabream','Sparus aurata','finfish','marine'],
  ['ميجر','Meagre','Argyrosomus regius','finfish','marine'],
  ['هامور','Grouper','Epinephelus spp.','finfish','marine'],
  ['كوبيا','Cobia','Rachycentron canadum','finfish','marine'],
  ['سلمون أطلسي','Atlantic salmon','Salmo salar','finfish','marine'],
  ['بوري','Grey mullet','Mugil cephalus','finfish','brackish'],
  ['سيجان','Rabbitfish','Siganus spp.','finfish','marine'],
  ['جمبري فانامي','Whiteleg shrimp','Litopenaeus vannamei','shrimp','marine'],
  ['جمبري ببوي (مونودون)','Black tiger shrimp','Penaeus monodon','shrimp','marine'],
  ['استاكوزا','Spiny lobster','Panulirus spp.','other','marine'],
  ['سلطعون الطين','Mud crab','Scylla serrata','other','brackish'],
  ['خيار البحر الرملي','Sandfish sea cucumber','Holothuria scabra','other','marine']
].map(([commonNameAr,commonNameEn,scientificName,taxonGroup,waterCompatibility],i)=>({
  id: `sp-${scientificName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}`, 
  commonNameAr,commonNameEn,scientificName,taxonGroup,waterCompatibility
}));
