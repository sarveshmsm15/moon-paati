export type GameMode = "solo" | "duo" | "arcade";

export type AnimationState = "idle" | "walk" | "run" | "jump" | "cook" | "interact" | "wave" | "stun";

export type AlienType =
  | "green_patrol"
  | "purple_crater"
  | "armored_rock"
  | "flying_scout"
  | "alien_guardian";

export type WorldZoneId =
  | "kitchen"
  | "greenhouse"
  | "supply_station"
  | "crater"
  | "alien_territory";

export interface AlienEnemyState {
  id: string;
  type: AlienType;
  name: string;
  position: Vector3Tuple;
  homePosition: Vector3Tuple;
  rotationY: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  detectRange: number;
  attackRange: number;
  stunnedUntil: number;
  defeatedUntil: number;
  discovered: boolean;
  dropsItemId?: string;
}

export interface Vector3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface AstronautCustomization {
  suitColor: string;
  visorTint: string;
  accentColor: string;
  badge: string;
}

export interface PlayerProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: "PLAYER" | "MODERATOR" | "ADMIN";
  xp: number;
  level: number;
  lunarCoins: number;
  customization: AstronautCustomization;
}

export interface InventoryItem {
  itemId: string;
  name: string;
  category: "ingredient" | "dish" | "cosmetic" | "tool";
  quantity: number;
}

export interface RecipeDefinition {
  id: string;
  name: string;
  description: string;
  ingredients: Record<string, number>;
  rewardXp: number;
  rewardCoins: number;
  cookTimeSeconds: number;
}

export interface MissionObjective {
  id: string;
  description: string;
  type: "talk" | "collect" | "repair" | "cook";
  targetId: string;
  requiredCount: number;
}

export interface MissionDefinition {
  id: string;
  title: string;
  thunglishIntro: string;
  englishIntro: string;
  mode: "solo" | "duo";
  objectives: MissionObjective[];
  rewardXp: number;
  rewardCoins: number;
}

export interface DialogueLine {
  id: string;
  context: "greeting" | "mission_start" | "collect" | "cook_success" | "cook_chaos" | "duo_banter" | "repair";
  thunglish: string;
  english: string;
}

export interface RemotePlayerState {
  playerId: string;
  displayName: string;
  position: Vector3Tuple;
  rotationY: number;
  animation: AnimationState;
  customization: AstronautCustomization;
  carryingItem?: string | null;
}

export interface SharedWorldState {
  oxygenRepaired: boolean;
  greenhouseUnlocked: boolean;
  collectedNodeIds: string[];
  kitchenPrepDone: boolean;
  kitchenCookDone: boolean;
  duoMissionActive: boolean;
  duoMissionTimer: number;
  duoMissionCompleted: boolean;
}

export type ClientToServerMessage =
  | { type: "create_room"; playerId: string; displayName: string; customization: AstronautCustomization }
  | { type: "join_room"; roomCode: string; playerId: string; displayName: string; customization: AstronautCustomization }
  | { type: "player_update"; position: Vector3Tuple; rotationY: number; animation: AnimationState; carryingItem?: string | null }
  | { type: "world_interact"; action: "repair_oxygen" | "collect_node" | "prep_kitchen" | "cook_kitchen" | "start_duo_mission"; targetId?: string }
  | { type: "chat_message"; text: string; emote?: string }
  | { type: "city_order_create"; requestId: string; vendorId: string; itemId: string; quantity: number }
  | { type: "city_order_collect"; orderId: string }
  | { type: "city_seat_claim"; seatId: string }
  | { type: "city_seat_release" }
  | { type: "city_bus_board"; destinationStopName?: string | null }
  | { type: "city_bus_destination"; destinationStopName: string }
  | { type: "city_bus_exit" }
  | { type: "city_activity_claim"; activityId: string }
  | { type: "leave_room" };

export type ServerToClientMessage =
  | { type: "room_joined"; roomCode: string; hostId: string; players: RemotePlayerState[]; world: SharedWorldState; city?: unknown }
  | { type: "player_joined"; player: RemotePlayerState }
  | { type: "player_left"; playerId: string; newHostId?: string }
  | { type: "player_state"; player: RemotePlayerState }
  | { type: "world_state"; world: SharedWorldState; actorName?: string; eventText?: string }
  | { type: "city_state"; city: unknown; actorName?: string; eventText?: string }
  | { type: "city_action_result"; ok: boolean; action: string; code?: string; message?: string; rewardXp?: number; orderId?: string }
  | { type: "chat_broadcast"; id: string; senderId: string; senderName: string; text: string; emote?: string; timestamp: number }
  | { type: "duo_mission_result"; success: boolean; rewardXp: number; rewardCoins: number; message: string }
  | { type: "error"; code: string; message: string };
