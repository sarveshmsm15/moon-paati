export interface InteriorDef {
  id: string;
  name: string;
  emoji: string;
  hostName: string;
  hostRole: string;
  hostQuote: string;
  accent: string;
  bg: string;
  worldPos: [number, number, number];
  actions: Array<{
    id: string;
    label: string;
    costCoins: number;
    rewardText: string;
    effect: "heal" | "energy" | "tickets" | "coins" | "xp";
    amount: number;
  }>;
}

export const ENTERABLE_INTERIORS: InteriorDef[] = [
  {
    id: "int_hotel",
    name: "Starlight Space Hotel",
    emoji: "🏨",
    hostName: "Manager Kavitha",
    hostRole: "Concierge",
    hostQuote: "Welcome to our Earth-view suites! Take a zero-G nap and recharge.",
    accent: "#FACC15",
    bg: "#1E1B4B",
    worldPos: [240, 0, -320],
    actions: [
      { id: "hotel_nap", label: "Suite Nap (Full HP)", costCoins: 0, rewardText: "+100% Suit HP", effect: "heal", amount: 100 },
      { id: "hotel_brunch", label: "Order Orbital Brunch", costCoins: 20, rewardText: "+40 XP & Full Energy", effect: "energy", amount: 100 },
    ],
  },
  {
    id: "int_mall",
    name: "O2 Mega City Mall",
    emoji: "🛍️",
    hostName: "Vendor Karthik",
    hostRole: "Shopkeeper",
    hostQuote: "Fresh moon fashion, park passes & snacks straight inside the dome!",
    accent: "#38BDF8",
    bg: "#082F49",
    worldPos: [-290, 0, -280],
    actions: [
      { id: "mall_pass", label: "Buy Park Ticket Bundle", costCoins: 25, rewardText: "+18 Park Tickets", effect: "tickets", amount: 18 },
      { id: "mall_promo", label: "Claim Mall Visitor Bonus", costCoins: 0, rewardText: "+35 XP", effect: "xp", amount: 35 },
    ],
  },
  {
    id: "int_hospital",
    name: "Lunar Med & Bio-Clinic",
    emoji: "🏥",
    hostName: "Dr. Meera",
    hostRole: "Chief Medic",
    hostQuote: "Got bumped by a Crater Bouncer? Let's patch that suit right up!",
    accent: "#4ADE80",
    bg: "#052E16",
    worldPos: [-18, 0, -4],
    actions: [
      { id: "hosp_heal", label: "Full Bio-Scan Heal", costCoins: 0, rewardText: "+100% Health", effect: "heal", amount: 100 },
      { id: "hosp_boost", label: "Stun Core Tune-Up", costCoins: 0, rewardText: "+100% Energy", effect: "energy", amount: 100 },
    ],
  },
  {
    id: "int_petshop",
    name: "Moon Pet Boutique",
    emoji: "🐾",
    hostName: "Caretaker Anu",
    hostRole: "Pet Stylist",
    hostQuote: "Treat your fuzzy companions to cosmic snacks and sparkly collars!",
    accent: "#F472B6",
    bg: "#4A044E",
    worldPos: [-140, 0, -215],
    actions: [
      { id: "pet_treat", label: "Buy Cosmic Pet Treats", costCoins: 15, rewardText: "+45 XP", effect: "xp", amount: 45 },
      { id: "pet_show", label: "Enter Mini Pet Parade", costCoins: 0, rewardText: "+12 Park Tickets", effect: "tickets", amount: 12 },
    ],
  },
  {
    id: "int_garage",
    name: "Turbo Lunar Garage",
    emoji: "🔧",
    hostName: "Mechanic Senthil",
    hostRole: "Lead Tech",
    hostQuote: "Keep your hover bike, scooter & drone gleaming at orbital speed!",
    accent: "#FB923C",
    bg: "#431407",
    worldPos: [-215, 0, 75],
    actions: [
      { id: "gar_charge", label: "Overcharge Thrusters", costCoins: 0, rewardText: "+100% Energy", effect: "energy", amount: 100 },
      { id: "gar_tune", label: "Sponsor Sticker Bonus", costCoins: 0, rewardText: "+30 Coins", effect: "coins", amount: 30 },
    ],
  },
  {
    id: "int_kitchen_loft",
    name: "Paati's VIP Tasting Room",
    emoji: "🍽️",
    hostName: "Paati",
    hostRole: "Head Chef",
    hostQuote: "Ukkandhu sooda dosa saapdu kanna! Indha view Earth-la kooda kedaiyadhu!",
    accent: "#F59E0B",
    bg: "#291706",
    worldPos: [0, 0, -7],
    actions: [
      { id: "kit_rasam", label: "Sip Hot Immunity Rasam", costCoins: 0, rewardText: "+100% Health", effect: "heal", amount: 100 },
      { id: "kit_coffee", label: "Zero-G Filter Coffee", costCoins: 0, rewardText: "+100% Energy", effect: "energy", amount: 100 },
    ],
  },
];

export interface WildlifePhotoTarget {
  id: string;
  name: string;
  category: "wildlife" | "landmark" | "rare";
  emoji: string;
  locationLabel: string;
  pos: [number, number, number];
  snapRadius: number;
  rewardCoins: number;
  rewardXp: number;
  rewardTickets: number;
}

export const WILDLIFE_PHOTO_TARGETS: WildlifePhotoTarget[] = [
  { id: "pic_deer", name: "Moon Forest Deer", category: "wildlife", emoji: "🦌", locationLabel: "Moon Forest (N)", pos: [0, 0, -295], snapRadius: 65, rewardCoins: 45, rewardXp: 65, rewardTickets: 12 },
  { id: "pic_owl", name: "Gliding Forest Owl", category: "wildlife", emoji: "🦉", locationLabel: "Moon Forest (N)", pos: [0, 0, -295], snapRadius: 65, rewardCoins: 45, rewardXp: 65, rewardTickets: 12 },
  { id: "pic_cat", name: "Sanctuary Siamese Cat", category: "wildlife", emoji: "🐱", locationLabel: "Moon Pet World", pos: [-140, 0, -215], snapRadius: 55, rewardCoins: 40, rewardXp: 55, rewardTickets: 10 },
  { id: "pic_ferris", name: "Giant Moon Ferris Wheel", category: "landmark", emoji: "🎡", locationLabel: "Amusement Park", pos: [145, 0, -210], snapRadius: 65, rewardCoins: 50, rewardXp: 70, rewardTickets: 15 },
  { id: "pic_o2", name: "O2 Mega City Skyline", category: "landmark", emoji: "🏙️", locationLabel: "O2 Mega City (NW)", pos: [-290, 0, -280], snapRadius: 85, rewardCoins: 60, rewardXp: 85, rewardTickets: 18 },
  { id: "pic_temple", name: "Japanese Pagoda Temple", category: "landmark", emoji: "⛩️", locationLabel: "Far NE Temple", pos: [415, 0, -395], snapRadius: 75, rewardCoins: 65, rewardXp: 90, rewardTickets: 18 },
  { id: "pic_persian", name: "Persian Oasis City", category: "landmark", emoji: "🕌", locationLabel: "SE Oasis City", pos: [420, 0, 185], snapRadius: 80, rewardCoins: 65, rewardXp: 90, rewardTickets: 18 },
  { id: "pic_jwst", name: "Crystal Observatory JWST", category: "rare", emoji: "🔭", locationLabel: "Far South", pos: [0, 0, 415], snapRadius: 70, rewardCoins: 80, rewardXp: 110, rewardTickets: 24 },
];

export interface StoryChapterDef {
  id: string;
  number: number;
  title: string;
  emoji: string;
  waypoint: [number, number, number];
  waypointLabel: string;
  lines: Array<{ speaker: string; role: string; thunglish: string; english: string; color: string }>;
  rewardXp: number;
  rewardCoins: number;
  rewardTickets: number;
}

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: "ch1_first_dosa",
    number: 1,
    title: "Touchdown & The First Dosa",
    emoji: "🚀",
    waypoint: [0, 0, -7],
    waypointLabel: "Paati's Kitchen",
    lines: [
      { speaker: "Paati", role: "Head Chef", thunglish: "Dei kanna! Moon-la landing super, aana first breakfast ready pannanum!", english: "Hey dear! Great Moon landing, now let's make breakfast first!", color: "#FACC15" },
      { speaker: "Arjun", role: "Scout", thunglish: "Roger Paati! Greenhouse-la irundhu fresh rice & curry leaves eduthuttu varen!", english: "Roger Paati! Bringing fresh rice and curry leaves from the Greenhouse!", color: "#38BDF8" },
    ],
    rewardXp: 100,
    rewardCoins: 60,
    rewardTickets: 10,
  },
  {
    id: "ch2_o2_signal",
    number: 2,
    title: "The O2 Megacity Signal",
    emoji: "📡",
    waypoint: [-290, 0, -280],
    waypointLabel: "O2 Mega City",
    lines: [
      { speaker: "Cmdr. Vikram", role: "Engineer", thunglish: "O2 Mega City-la irundhu oru mysterious festival signal vandhirukku!", english: "A mysterious festival signal just arrived from O2 Mega City!", color: "#60A5FA" },
      { speaker: "Ananya", role: "Scout", thunglish: "Express Delivery Scooter eduthu straight-a anga polama?", english: "Shall we hop on the Express Scooter and head straight there?", color: "#F472B6" },
    ],
    rewardXp: 130,
    rewardCoins: 80,
    rewardTickets: 14,
  },
  {
    id: "ch3_pine_forest",
    number: 3,
    title: "Shadows in the Pine Forest",
    emoji: "🌲",
    waypoint: [0, 0, -295],
    waypointLabel: "Moon Forest (N)",
    lines: [
      { speaker: "Dr. Meera", role: "Scientist", thunglish: "North Pine Forest-la rare glowing deer & owls return aayirukku!", english: "Rare glowing deer and owls have returned to the North Pine Forest!", color: "#C084FC" },
      { speaker: "Paati", role: "Head Chef", thunglish: "Camera-la super photo edu, aana wildlife-a disturb pannadha da!", english: "Snap a great photo, just don't disturb the wildlife!", color: "#FACC15" },
    ],
    rewardXp: 150,
    rewardCoins: 95,
    rewardTickets: 18,
  },
  {
    id: "ch4_crystal_caves",
    number: 4,
    title: "Secrets of the Crystal Caves",
    emoji: "💎",
    waypoint: [-470, 0, 120],
    waypointLabel: "Whispering Crystal Cave",
    lines: [
      { speaker: "Zuzu", role: "Alien Tourist", thunglish: "Beep-boop! Hidden cave chests-la rare Moon Jellyfish & Dragon irukku!", english: "Beep-boop! Hidden cave chests hold rare Moon Jellyfish & Dragons!", color: "#E879F9" },
      { speaker: "Mani", role: "Sous-Chef", thunglish: "Treasure kedaicha, namma Moon Home gallery-la display pannalam!", english: "When we find treasure, let's display it inside our Moon Home!", color: "#FB923C" },
    ],
    rewardXp: 180,
    rewardCoins: 120,
    rewardTickets: 22,
  },
  {
    id: "ch5_orbital_festival",
    number: 5,
    title: "The Grand Orbital Festival",
    emoji: "🎆",
    waypoint: [145, 0, -210],
    waypointLabel: "Amusement Park",
    lines: [
      { speaker: "Paati", role: "Head Chef", thunglish: "Ellaa cities-um onna serndhu Moon Paati Festival celebrate pannudhu!", english: "Every city on the Moon is uniting to celebrate the Moon Paati Festival!", color: "#FACC15" },
      { speaker: "Crew", role: "Sector 7", thunglish: "Ferris Wheel, Hot Dosas & Music — Moon-la life semma mass!", english: "Ferris Wheel, Hot Dosas & Music — life on the Moon is awesome!", color: "#4ADE80" },
    ],
    rewardXp: 250,
    rewardCoins: 180,
    rewardTickets: 35,
  },
];

export interface BusinessDef {
  id: string;
  name: string;
  emoji: string;
  sector: string;
  baseCost: number;
  basePayout: number;
  color: string;
}

export const BUSINESS_CATALOG: BusinessDef[] = [
  { id: "biz_kitchen", name: "Paati's Express Diner", emoji: "🥞", sector: "Hospitality", baseCost: 0, basePayout: 30, color: "#F59E0B" },
  { id: "biz_petshop", name: "Moon Pet Boutique", emoji: "🐾", sector: "Pet Care", baseCost: 110, basePayout: 55, color: "#F472B6" },
  { id: "biz_hotel", name: "Starlight Space Hotel", emoji: "🏨", sector: "Tourism", baseCost: 190, basePayout: 90, color: "#FACC15" },
  { id: "biz_garage", name: "Turbo Lunar Garage", emoji: "🔧", sector: "Vehicles", baseCost: 260, basePayout: 120, color: "#38BDF8" },
];

export interface BusinessState {
  level: number; // 0 = locked, 1..5 = owned
  staff: number; // 0..3
}
