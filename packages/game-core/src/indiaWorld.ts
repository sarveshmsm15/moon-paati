/**
 * MOON PAATI — PHASE 12: INDIA OPEN-WORLD REGISTRY
 * Covers all 28 Indian States and 8 Union Territories with geographic
 * coordinates (percentage map layout), capitals, rivers/landmarks,
 * flagship Chennai districts, Indian festivals, and Rex–LOSH relationship progression.
 */

export type IndiaZone = "North" | "South" | "East" | "West" | "Central" | "Northeast" | "Islands";

export interface IndiaRegionDef {
  id: string;
  name: string;
  kind: "state" | "ut";
  capital: string;
  zone: IndiaZone;
  mapX: number; // 0..100 geographic longitude %
  mapY: number; // 0..100 geographic latitude %
  biome: string;
  majorCities: string[];
  highwaysAndRail: string;
  riversAndLandmarks: string;
  playableFlagship?: boolean;
}

export const INDIA_REGIONS_36: IndiaRegionDef[] = [
  // 28 STATES
  { id: "ap", name: "Andhra Pradesh", kind: "state", capital: "Amaravati", zone: "South", mapX: 49, mapY: 68, biome: "Coastal Plains & Eastern Ghats", majorCities: ["Visakhapatnam", "Vijayawada", "Tirupati"], highwaysAndRail: "NH16 • East Coast Railway", riversAndLandmarks: "Krishna & Godavari Deltas" },
  { id: "ar", name: "Arunachal Pradesh", kind: "state", capital: "Itanagar", zone: "Northeast", mapX: 89, mapY: 27, biome: "Eastern Himalayan Forests", majorCities: ["Itanagar", "Tawang"], highwaysAndRail: "NH13 Trans-Arunachal", riversAndLandmarks: "Siang River & Tawang Monastery" },
  { id: "as", name: "Assam", kind: "state", capital: "Dispur", zone: "Northeast", mapX: 82, mapY: 34, biome: "Brahmaputra Valley & Tea Estates", majorCities: ["Guwahati", "Dibrugarh"], highwaysAndRail: "NH27 • Northeast Frontier Rail", riversAndLandmarks: "Brahmaputra River & Kaziranga" },
  { id: "br", name: "Bihar", kind: "state", capital: "Patna", zone: "East", mapX: 62, mapY: 37, biome: "Gangetic Plains", majorCities: ["Patna", "Gaya"], highwaysAndRail: "NH19 • East Central Rail", riversAndLandmarks: "Ganga River & Bodh Gaya" },
  { id: "cg", name: "Chhattisgarh", kind: "state", capital: "Raipur", zone: "Central", mapX: 54, mapY: 52, biome: "Sal Forests & Plateaus", majorCities: ["Raipur", "Bilaspur"], highwaysAndRail: "NH53 • SECR Rail", riversAndLandmarks: "Mahanadi & Chitrakote Falls" },
  { id: "ga", name: "Goa", kind: "state", capital: "Panaji", zone: "West", mapX: 28, mapY: 69, biome: "Konkan Coast & Palm Beaches", majorCities: ["Panaji", "Margao"], highwaysAndRail: "NH66 • Konkan Railway", riversAndLandmarks: "Mandovi River & Coastal Forts" },
  { id: "gj", name: "Gujarat", kind: "state", capital: "Gandhinagar", zone: "West", mapX: 20, mapY: 47, biome: "Rann Salt Desert & Coastline", majorCities: ["Ahmedabad", "Surat", "Vadodara"], highwaysAndRail: "NH48 • Western Railway", riversAndLandmarks: "Sabarmati, Narmada & Gir" },
  { id: "hr", name: "Haryana", kind: "state", capital: "Chandigarh", zone: "North", mapX: 35, mapY: 26, biome: "Alluvial Farmlands", majorCities: ["Gurugram", "Faridabad"], highwaysAndRail: "NH44 • Northern Railway", riversAndLandmarks: "Yamuna & Sultanpur" },
  { id: "hp", name: "Himachal Pradesh", kind: "state", capital: "Shimla", zone: "North", mapX: 38, mapY: 18, biome: "Himalayan Valleys & Snow Peaks", majorCities: ["Shimla", "Manali", "Dharamshala"], highwaysAndRail: "NH3 • Kalka-Shimla Rail", riversAndLandmarks: "Beas, Sutlej & Rohtang" },
  { id: "jh", name: "Jharkhand", kind: "state", capital: "Ranchi", zone: "East", mapX: 62, mapY: 44, biome: "Chota Nagpur Plateau & Falls", majorCities: ["Ranchi", "Jamshedpur"], highwaysAndRail: "NH33 • South Eastern Rail", riversAndLandmarks: "Subarnarekha & Hundru Falls" },
  { id: "ka", name: "Karnataka", kind: "state", capital: "Bengaluru", zone: "South", mapX: 36, mapY: 73, biome: "Deccan Tech Hub & Western Ghats", majorCities: ["Bengaluru", "Mysuru", "Mangaluru"], highwaysAndRail: "NH44/NH48 • SWR Rail", riversAndLandmarks: "Kaveri, Tungabhadra & Hampi" },
  { id: "kl", name: "Kerala", kind: "state", capital: "Thiruvananthapuram", zone: "South", mapX: 36, mapY: 86, biome: "Backwaters, Coconut Palms & Ghats", majorCities: ["Kochi", "Thiruvananthapuram", "Kozhikode"], highwaysAndRail: "NH66 • Southern Railway", riversAndLandmarks: "Periyar, Vembanad Backwaters" },
  { id: "mp", name: "Madhya Pradesh", kind: "state", capital: "Bhopal", zone: "Central", mapX: 42, mapY: 46, biome: "Central Highlands & Tiger Reserves", majorCities: ["Bhopal", "Indore", "Jabalpur"], highwaysAndRail: "NH46 • West Central Rail", riversAndLandmarks: "Narmada, Betwa & Sanchi" },
  { id: "mh", name: "Maharashtra", kind: "state", capital: "Mumbai", zone: "West", mapX: 32, mapY: 59, biome: "Konkan Coast & Sahyadri Ranges", majorCities: ["Mumbai", "Pune", "Nagpur"], highwaysAndRail: "NH48 • Central & Western Rail", riversAndLandmarks: "Godavari, Krishna & Marine Drive" },
  { id: "mn", name: "Manipur", kind: "state", capital: "Imphal", zone: "Northeast", mapX: 87, mapY: 40, biome: "Loktak Floating Lake & Hills", majorCities: ["Imphal"], highwaysAndRail: "NH2 • Jiribam-Imphal Rail", riversAndLandmarks: "Loktak Lake & Keibul Lamjao" },
  { id: "ml", name: "Meghalaya", kind: "state", capital: "Shillong", zone: "Northeast", mapX: 79, mapY: 38, biome: "Cloud Forests & Living Root Bridges", majorCities: ["Shillong", "Cherrapunji"], highwaysAndRail: "NH6 Hill Highway", riversAndLandmarks: "Umiam Lake & Nohkalikai Falls" },
  { id: "mz", name: "Mizoram", kind: "state", capital: "Aizawl", zone: "Northeast", mapX: 84, mapY: 46, biome: "Lush Bamboo Ridges", majorCities: ["Aizawl"], highwaysAndRail: "NH54 • Bairabi-Sairang Rail", riversAndLandmarks: "Tlawng River & Phawngpui" },
  { id: "nl", name: "Nagaland", kind: "state", capital: "Kohima", zone: "Northeast", mapX: 88, mapY: 35, biome: "Naga Hills & Terrace Farms", majorCities: ["Kohima", "Dimapur"], highwaysAndRail: "NH29 • Dimapur Railhead", riversAndLandmarks: "Dzukou Valley & Japfu Peak" },
  { id: "od", name: "Odisha", kind: "state", capital: "Bhubaneswar", zone: "East", mapX: 61, mapY: 56, biome: "Bay Coast, Lagoons & Temples", majorCities: ["Bhubaneswar", "Puri", "Cuttack"], highwaysAndRail: "NH16 • East Coast Rail", riversAndLandmarks: "Mahanadi & Chilika Lake" },
  { id: "pb", name: "Punjab", kind: "state", capital: "Chandigarh", zone: "North", mapX: 32, mapY: 21, biome: "Five-River Fertile Plains", majorCities: ["Amritsar", "Ludhiana", "Jalandhar"], highwaysAndRail: "NH44 • Northern Railway", riversAndLandmarks: "Sutlej, Beas & Golden Temple" },
  { id: "rj", name: "Rajasthan", kind: "state", capital: "Jaipur", zone: "West", mapX: 25, mapY: 35, biome: "Thar Desert & Sandstone Forts", majorCities: ["Jaipur", "Udaipur", "Jodhpur"], highwaysAndRail: "NH48 • North Western Rail", riversAndLandmarks: "Aravalli Range & Amber Fort" },
  { id: "sk", name: "Sikkim", kind: "state", capital: "Gangtok", zone: "Northeast", mapX: 70, mapY: 31, biome: "Alpine Glaciers & Monasteries", majorCities: ["Gangtok"], highwaysAndRail: "NH10 • Sevoke-Rangpo Corridor", riversAndLandmarks: "Teesta River & Kangchenjunga" },
  { id: "tn", name: "Tamil Nadu", kind: "state", capital: "Chennai", zone: "South", mapX: 44, mapY: 84, biome: "Coromandel Coast, Dravidian Cities & Nilgiris", majorCities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Thanjavur", "Kanyakumari", "Ooty"], highwaysAndRail: "NH48/NH32 • Southern Railway & Chennai Metro", riversAndLandmarks: "Kaveri, Marina Beach & Nilgiri Hills", playableFlagship: true },
  { id: "tg", name: "Telangana", kind: "state", capital: "Hyderabad", zone: "South", mapX: 45, mapY: 63, biome: "Deccan Granite Plateau", majorCities: ["Hyderabad", "Warangal"], highwaysAndRail: "NH44/NH65 • South Central Rail", riversAndLandmarks: "Musi, Godavari & Charminar" },
  { id: "tr", name: "Tripura", kind: "state", capital: "Agartala", zone: "Northeast", mapX: 80, mapY: 44, biome: "Riverine Valleys & Palaces", majorCities: ["Agartala"], highwaysAndRail: "NH8 • Agartala Rail", riversAndLandmarks: "Gomati River & Ujjayanta" },
  { id: "up", name: "Uttar Pradesh", kind: "state", capital: "Lucknow", zone: "North", mapX: 49, mapY: 34, biome: "Ganga-Yamuna Doab", majorCities: ["Lucknow", "Varanasi", "Agra", "Kanpur"], highwaysAndRail: "NH19/NH27 • Northern & NCR Rail", riversAndLandmarks: "Ganga, Yamuna & Sangam" },
  { id: "uk", name: "Uttarakhand", kind: "state", capital: "Dehradun", zone: "North", mapX: 43, mapY: 22, biome: "Garhwal & Kumaon Himalayas", majorCities: ["Dehradun", "Rishikesh", "Nainital"], highwaysAndRail: "NH7 • Dehradun Rail", riversAndLandmarks: "Ganga Origin & Valley of Flowers" },
  { id: "wb", name: "West Bengal", kind: "state", capital: "Kolkata", zone: "East", mapX: 68, mapY: 45, biome: "Hooghly Riverfront & Sundarbans", majorCities: ["Kolkata", "Darjeeling", "Siliguri"], highwaysAndRail: "NH16/NH19 • Kolkata Metro & Trams", riversAndLandmarks: "Hooghly, Howrah Bridge & Sundarbans" },

  // 8 UNION TERRITORIES
  { id: "an", name: "Andaman and Nicobar Islands", kind: "ut", capital: "Sri Vijaya Puram (Port Blair)", zone: "Islands", mapX: 84, mapY: 82, biome: "Tropical Coral Archipelago", majorCities: ["Port Blair"], highwaysAndRail: "NH4 Andaman Trunk • Sea & Air Routes", riversAndLandmarks: "Radhanagar Beach & Coral Reefs" },
  { id: "ch", name: "Chandigarh", kind: "ut", capital: "Chandigarh", zone: "North", mapX: 35, mapY: 22, biome: "Planned Grid City & Rock Garden", majorCities: ["Chandigarh"], highwaysAndRail: "NH5 • Chandigarh Junction", riversAndLandmarks: "Sukhna Lake & Capitol Complex" },
  { id: "dn", name: "Dadra and Nagar Haveli and Daman and Diu", kind: "ut", capital: "Daman", zone: "West", mapX: 24, mapY: 55, biome: "Arabian Sea Coast & River Forests", majorCities: ["Daman", "Silvassa", "Diu"], highwaysAndRail: "NH48 Spur • Vapi Railhead", riversAndLandmarks: "Daman Ganga & Diu Fort" },
  { id: "dl", name: "Delhi", kind: "ut", capital: "New Delhi", zone: "North", mapX: 38, mapY: 28, biome: "Historic Capital & Metro Network", majorCities: ["New Delhi", "Old Delhi"], highwaysAndRail: "NH44/NH48 • Delhi Metro & New Delhi Rail", riversAndLandmarks: "Yamuna, India Gate & Red Fort" },
  { id: "jk", name: "Jammu and Kashmir", kind: "ut", capital: "Srinagar / Jammu", zone: "North", mapX: 33, mapY: 11, biome: "Kashmir Valley & Alpine Lakes", majorCities: ["Srinagar", "Jammu"], highwaysAndRail: "NH44 • Udhampur-Srinagar-Baramulla Rail", riversAndLandmarks: "Jhelum, Dal Lake & Gulmarg" },
  { id: "la", name: "Ladakh", kind: "ut", capital: "Leh", zone: "North", mapX: 41, mapY: 9, biome: "High-Altitude Cold Desert", majorCities: ["Leh", "Kargil"], highwaysAndRail: "NH1 Leh-Srinagar • Kushok Bakula Airport", riversAndLandmarks: "Indus, Pangong Tso & Monasteries" },
  { id: "ld", name: "Lakshadweep", kind: "ut", capital: "Kavaratti", zone: "Islands", mapX: 24, mapY: 85, biome: "Arabian Sea Coral Atolls", majorCities: ["Kavaratti", "Agatti"], highwaysAndRail: "Inter-Island Ferry & Agatti Airstrip", riversAndLandmarks: "Lagoon Reefs & Bangaram Atoll" },
  { id: "py", name: "Puducherry", kind: "ut", capital: "Puducherry", zone: "South", mapX: 46, mapY: 82, biome: "Coromandel Promenade & Boulevard", majorCities: ["Puducherry", "Karaikal"], highwaysAndRail: "NH32 ECR • Puducherry Rail", riversAndLandmarks: "Promenade Beach & Auroville" },
];

export interface ChennaiDistrictDef {
  id: string;
  name: string;
  worldPos: [number, number, number];
  highlight: string;
}

export const CHENNAI_DISTRICTS_12: ChennaiDistrictDef[] = [
  { id: "anna_salai", name: "Mount Road (Anna Salai)", worldPos: [0, 0, -60], highlight: "Flagship central avenue with left-side Indian traffic" },
  { id: "t_nagar", name: "T. Nagar Bazaar", worldPos: [130, 0, -60], highlight: "Shopping streets, street food carts & textiles" },
  { id: "anna_nagar", name: "Anna Nagar & School", worldPos: [-110, 0, -52], highlight: "City School Campus where Rex meets LOSH" },
  { id: "marina", name: "Marina Beach Promenade", worldPos: [210, 0, -100], highlight: "Golden Coromandel shoreline, lighthouse & breezes" },
  { id: "mylapore", name: "Mylapore Cultural Square", worldPos: [0, 0, -120], highlight: "Love Fountain roundabout, benches & heritage lanes" },
  { id: "adyar", name: "Adyar & South Residential", worldPos: [16, 0, 108], highlight: "Rex's family home, chai corner & calm streets" },
  { id: "egmore", name: "Egmore & Civic Hospital", worldPos: [-130, 0, -180], highlight: "Hospital, museum, fire station & clock tower" },
  { id: "central", name: "Chennai Central & Metro Park", worldPos: [130, 0, -180], highlight: "Transit hub, tramway, waterfall & Ferris wheel" },
  { id: "guindy", name: "Guindy Research Park", worldPos: [0, 0, -320], highlight: "Wildarion Research Park & Dr. Mitu's bio-lab" },
  { id: "omr", name: "OMR Tech & Spaceport Corridor", worldPos: [0, 0, -430], highlight: "Wildarion Launch Pad & aerospace complex" },
  { id: "velachery", name: "Velachery Lakefront", worldPos: [-45, 0, 40], highlight: "Neighborhood park & coffee corner" },
  { id: "ecr", name: "ECR Coastal Drive", worldPos: [210, 0, -20], highlight: "Palm-lined coastal boulevard along Bay of Bengal" },
];

export interface RexLoshCommandDef {
  id: string;
  label: string;
  minStep: number;
  minTrust: number;
  trustDelta: number;
  friendshipDelta: number;
  memoryDelta: number;
  rexLine: string;
  loshReply: string;
}

export const REX_LOSH_COMMANDS: RexLoshCommandDef[] = [
  {
    id: "talk",
    label: "Talk",
    minStep: 2,
    minTrust: 0,
    trustDelta: 4,
    friendshipDelta: 6,
    memoryDelta: 1,
    rexLine: "How's your morning going at City School, Losh?",
    loshReply: "Much better now that you're here, Rex! Ready for science class?",
  },
  {
    id: "ask_day",
    label: "Ask About Her Day",
    minStep: 2,
    minTrust: 5,
    trustDelta: 5,
    friendshipDelta: 5,
    memoryDelta: 1,
    rexLine: "Did you finish the orbital physics assignment yet?",
    loshReply: "Almost! Let's check the library notes together after the bell.",
  },
  {
    id: "canteen",
    label: "Invite to Canteen",
    minStep: 2,
    minTrust: 10,
    trustDelta: 6,
    friendshipDelta: 8,
    memoryDelta: 2,
    rexLine: "Want to grab hot masala chai & samosas at the canteen?",
    loshReply: "Yes! Extra ginger in the chai — you know me too well, Rex.",
  },
  {
    id: "study",
    label: "Study in Library",
    minStep: 3,
    minTrust: 18,
    trustDelta: 8,
    friendshipDelta: 6,
    memoryDelta: 2,
    rexLine: "Let's team up on the aerospace robotics project in the library.",
    loshReply: "Deal! You handle propulsion math and I'll calibrate the sensors.",
  },
  {
    id: "marina",
    label: "Visit Marina Beach",
    minStep: 3,
    minTrust: 25,
    trustDelta: 8,
    friendshipDelta: 10,
    memoryDelta: 3,
    rexLine: "After school, let's walk down Marina Beach Promenade at sunset.",
    loshReply: "The sea breeze and waves at Marina are my favourite place in Chennai!",
  },
  {
    id: "dreams",
    label: "Discuss Future Dreams",
    minStep: 4,
    minTrust: 35,
    trustDelta: 12,
    friendshipDelta: 10,
    memoryDelta: 4,
    rexLine: "One day I want to qualify for Wildarion Spaces and walk on the Moon.",
    loshReply: "And I'll be cheering from Mission Control — or right beside you, Rex!",
  },
];

export const INDIA_FESTIVALS: Array<{ id: string; name: string; region: string; highlight: string }> = [
  { id: "pongal", name: "Pongal Harvest Festival", region: "Tamil Nadu", highlight: "Kolam art, sugarcane & sweet Sakkarai Pongal in Mylapore" },
  { id: "diwali", name: "Diwali Festival of Lights", region: "Pan-India", highlight: "Earthen diyas, family sweets & glowing city skylines" },
  { id: "onam", name: "Onam", region: "Kerala", highlight: "Pookkalam floral carpets & Vallam Kali boat races" },
  { id: "holi", name: "Holi", region: "North & Central India", highlight: "Organic colours, folk music & community feasts" },
  { id: "durga_puja", name: "Durga Puja", region: "West Bengal", highlight: "Artistic pandals, dhak drums & riverfront processions" },
];
