/**
 * PHASE 20 — CENTRAL VOICE COMMAND REGISTRY, INTELLIGENT RESOLVER & PRIORITY QUEUE
 * - Covers Earth, Moon, Expedition, Launch Pad, Orbit, Living World & System commands
 * - Distinct speaker identities: Rex, LOSH, Dr. Mitu, Gautham, Wildarion Command, NPC
 * - Context-aware EN/TA response generation (never announces uncompleted progress)
 * - Priority queue with duplicate suppression & interruption rules
 * - Persistent Voice & Communication settings + automated coverage audit
 */

export type VoiceSpeakerId = "rex" | "losh" | "mitu" | "gautham" | "command" | "npc";
export type VoiceCommandPriority = "critical" | "mission" | "command" | "dialogue" | "chatter";
export type VoiceCommandWorld = "earth" | "moon" | "launch" | "orbit" | "global";
export type VoiceCommandCategory =
  | "earth_world"
  | "expedition"
  | "launch_pad"
  | "orbit"
  | "moon_world"
  | "menu_settings";

export const VOICE_PRIORITY_WEIGHT: Record<VoiceCommandPriority, number> = {
  critical: 4,
  mission: 3,
  command: 2,
  dialogue: 1,
  chatter: 0,
};

export interface VoiceCommandContext {
  collected?: number;
  deposited?: number;
  assembledStages?: number;
  launchStage?: number;
  locationName?: string;
  buildingName?: string;
  vehicleName?: string;
  dishName?: string;
  eventName?: string;
  faultName?: string;
  npcName?: string;
  settingLabel?: string;
  hour?: number;
  loshMet?: boolean;
  language?: "en" | "ta";
}

export interface VoiceCommandDef {
  id: string;
  world: VoiceCommandWorld;
  category: VoiceCommandCategory;
  speakerId: VoiceSpeakerId;
  priority: VoiceCommandPriority;
  dedupeWindowMs: number;
  mood: "normal" | "excited" | "driving" | "warning" | "emotional";
  enTemplate: (ctx: VoiceCommandContext) => string;
  taTemplate: (ctx: VoiceCommandContext) => string;
  fallbackText: string;
}

export interface ResolvedVoiceCommand {
  commandId: string;
  speakerId: VoiceSpeakerId;
  speakerLabel: string;
  priority: VoiceCommandPriority;
  mood: "normal" | "excited" | "driving" | "warning" | "emotional";
  text: string;
  enText: string;
  taText: string;
  dedupeKey: string;
  dedupeWindowMs: number;
}

export const SPEAKER_DISPLAY_LABELS: Record<VoiceSpeakerId, string> = {
  rex: "REX",
  losh: "LOSH",
  mitu: "DR. MITU",
  gautham: "GAUTHAM",
  command: "WILDARION COMMAND",
  npc: "CITIZEN",
};

export const VOICE_COMMAND_REGISTRY: ReadonlyArray<VoiceCommandDef> = [
  // EARTH WORLD
  {
    id: "earth.start_mission",
    world: "earth",
    category: "earth_world",
    speakerId: "mitu",
    priority: "mission",
    dedupeWindowMs: 5000,
    mood: "normal",
    enTemplate: (c) =>
      `Rex, Wildarion Spaceport needs all 500 components from 72 sites. We have ${c.deposited ?? 0} deposited so far.`,
    taTemplate: (c) =>
      `ரெக்ஸ், 72 தளங்களிலிருந்து 500 பாகங்கள் தேவை. இதுவரை ${c.deposited ?? 0} சேமிக்கப்பட்டுள்ளன.`,
    fallbackText: "Expedition briefing started.",
  },
  {
    id: "earth.open_atlas",
    world: "earth",
    category: "earth_world",
    speakerId: "command",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: () => "Place Radar and India Atlas online. Select a destination or resource site.",
    taTemplate: () => "பிளேஸ் ரேடார் மற்றும் இந்தியா வரைபடம் தயார். இலக்கைத் தேர்ந்தெடுக்கவும்.",
    fallbackText: "Navigation map opened.",
  },
  {
    id: "earth.track_destination",
    world: "earth",
    category: "earth_world",
    speakerId: "gautham",
    priority: "command",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: (c) =>
      c.locationName
        ? `Route locked for ${c.locationName}. Follow the navigation marker.`
        : "Resource site confirmed. Follow the navigation marker.",
    taTemplate: (c) =>
      c.locationName
        ? `${c.locationName} வழித்தடம் உறுதி செய்யப்பட்டது. வழிகாட்டியைப் பின்தொடரவும்.`
        : "வழித்தடம் உறுதி செய்யப்பட்டது.",
    fallbackText: "Destination tracked.",
  },
  {
    id: "earth.reach_destination",
    world: "earth",
    category: "earth_world",
    speakerId: "rex",
    priority: "mission",
    dedupeWindowMs: 4500,
    mood: "excited",
    enTemplate: (c) =>
      c.locationName ? `We have reached ${c.locationName}.` : "We have reached the extraction point.",
    taTemplate: (c) =>
      c.locationName ? `நாம் ${c.locationName} இடத்தை அடைந்துவிட்டோம்.` : "நாம் இலக்கை அடைந்துவிட்டோம்.",
    fallbackText: "Destination reached.",
  },
  {
    id: "earth.enter_building",
    world: "earth",
    category: "earth_world",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 3500,
    mood: "normal",
    enTemplate: (c) =>
      c.buildingName ? `Stepping inside ${c.buildingName}.` : "Entering facility.",
    taTemplate: (c) =>
      c.buildingName ? `${c.buildingName} உள்ளே செல்கிறேன்.` : "கட்டிடத்திற்குள் செல்கிறேன்.",
    fallbackText: "Entered building.",
  },
  {
    id: "earth.exit_building",
    world: "earth",
    category: "earth_world",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: () => "Back outside in Chennai.",
    taTemplate: () => "மீண்டும் சென்னை வீதியில்.",
    fallbackText: "Exited building.",
  },
  {
    id: "earth.drive_vehicle",
    world: "earth",
    category: "earth_world",
    speakerId: "losh",
    priority: "command",
    dedupeWindowMs: 4000,
    mood: "driving",
    enTemplate: (c) =>
      c.loshMet
        ? `Buckled in with you, Rex! Driving ${c.vehicleName ?? "the EV"} together.`
        : `Vehicle engaged: ${c.vehicleName ?? "EV Cruiser"}. Drive safely!`,
    taTemplate: () => "வாகனம் இயக்கத்தில் உள்ளது. பாதுகாப்பாகச் செல்லுங்கள்!",
    fallbackText: "Driving mode engaged.",
  },
  {
    id: "earth.exit_vehicle",
    world: "earth",
    category: "earth_world",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: () => "Parked safely. Continuing on foot.",
    taTemplate: () => "வாகனம் நிறுத்தப்பட்டது. நடந்து செல்கிறேன்.",
    fallbackText: "Exited vehicle.",
  },
  {
    id: "earth.public_transit",
    world: "earth",
    category: "earth_world",
    speakerId: "gautham",
    priority: "command",
    dedupeWindowMs: 3500,
    mood: "normal",
    enTemplate: (c) =>
      `Chennai transit confirmed: ${c.vehicleName ?? "Metro & City Bus"} en route to ${c.locationName ?? "next hub"}.`,
    taTemplate: () => "சென்னை பொது போக்குவரத்து பயணம் உறுதி செய்யப்பட்டது.",
    fallbackText: "Transit route active.",
  },
  {
    id: "earth.npc_greet",
    world: "earth",
    category: "earth_world",
    speakerId: "npc",
    priority: "chatter",
    dedupeWindowMs: 18000,
    mood: "normal",
    enTemplate: (c) =>
      `${c.npcName ?? "Citizen"}: Safe travels on the Wildarion expedition, Rex!`,
    taTemplate: (c) =>
      `${c.npcName ?? "குடிமகன்"}: நல்வாழ்த்துக்கள் ரெக்ஸ்!`,
    fallbackText: "Citizen greeted Rex.",
  },
  {
    id: "earth.living_world_open",
    world: "earth",
    category: "earth_world",
    speakerId: "losh",
    priority: "dialogue",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: () => "Here are our Living World events and crew check-ins, Rex.",
    taTemplate: () => "நிகழ்வுகள் மற்றும் குழு தொடர்புகள் இங்கே உள்ளன, ரெக்ஸ்.",
    fallbackText: "Living World opened.",
  },
  {
    id: "earth.event_complete",
    world: "earth",
    category: "earth_world",
    speakerId: "losh",
    priority: "mission",
    dedupeWindowMs: 4000,
    mood: "excited",
    enTemplate: (c) =>
      `Awesome job completing ${c.eventName ?? "that city event"}, Rex!`,
    taTemplate: (c) =>
      `${c.eventName ?? "நிகழ்வு"} வெற்றிகரமாக முடிந்தது, ரெக்ஸ்!`,
    fallbackText: "Optional world event completed.",
  },

  // EXPEDITION (500-COMPONENT LOOP)
  {
    id: "expedition.begin_extraction",
    world: "earth",
    category: "expedition",
    speakerId: "rex",
    priority: "mission",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: (c) =>
      `Starting component extraction at ${c.locationName ?? "the resource site"}.`,
    taTemplate: () => "பாகம் சேகரிப்பு தொடங்குகிறது.",
    fallbackText: "Starting component extraction.",
  },
  {
    id: "expedition.collect_partial",
    world: "earth",
    category: "expedition",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: (c) =>
      `Batch secured. Total collected is now ${c.collected ?? 0} of 500.`,
    taTemplate: (c) =>
      `பாகங்கள் சேகரிக்கப்பட்டன. மொத்தம் ${c.collected ?? 0} / 500.`,
    fallbackText: "Partial batch collected.",
  },
  {
    id: "expedition.complete_extraction",
    world: "earth",
    category: "expedition",
    speakerId: "losh",
    priority: "mission",
    dedupeWindowMs: 4000,
    mood: "excited",
    enTemplate: (c) =>
      `Nice work, Rex! Site cleared—we are at ${c.collected ?? 0} of 500 components.`,
    taTemplate: (c) =>
      `அருமை ரெக்ஸ்! தளம் முடிந்தது — ${c.collected ?? 0} / 500 பாகங்கள்.`,
    fallbackText: "Site extraction complete.",
  },
  {
    id: "expedition.inventory_full",
    world: "earth",
    category: "expedition",
    speakerId: "command",
    priority: "critical",
    dedupeWindowMs: 5000,
    mood: "warning",
    enTemplate: () => "Cargo capacity limit reached. Deposit components with Dr. Mitu at HQ.",
    taTemplate: () => "சரக்கு கொள்ளளவு நிரம்பியது. HQ-வில் ஒப்படைக்கவும்.",
    fallbackText: "Inventory capacity warning.",
  },
  {
    id: "expedition.view_inventory",
    world: "earth",
    category: "expedition",
    speakerId: "gautham",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: (c) =>
      `Manifest open: ${c.collected ?? 0} of 500 collected, ${c.deposited ?? 0} deposited at HQ.`,
    taTemplate: (c) =>
      `பட்டியல்: ${c.collected ?? 0}/500 சேகரிப்பு, ${c.deposited ?? 0} ஒப்படைப்பு.`,
    fallbackText: "Expedition manifest opened.",
  },
  {
    id: "expedition.deposit_components",
    world: "earth",
    category: "expedition",
    speakerId: "mitu",
    priority: "mission",
    dedupeWindowMs: 3500,
    mood: "normal",
    enTemplate: (c) =>
      `Excellent, Rex. Components verified—${c.deposited ?? 0} of 500 now logged in HQ assembly bay.`,
    taTemplate: (c) =>
      `சிறப்பு ரெக்ஸ். ${c.deposited ?? 0} / 500 பாகங்கள் HQ-வில் சரிபார்க்கப்பட்டன.`,
    fallbackText: "Components deposited at HQ.",
  },
  {
    id: "expedition.complete_assembly",
    world: "earth",
    category: "expedition",
    speakerId: "mitu",
    priority: "mission",
    dedupeWindowMs: 4000,
    mood: "excited",
    enTemplate: (c) =>
      `Stage ${c.assembledStages ?? 1} of 7 complete! Spacecraft systems are coming together, Rex.`,
    taTemplate: (c) =>
      `நிலை ${c.assembledStages ?? 1}/7 நிறைவடைந்தது! விண்கலம் தயாராகிறது.`,
    fallbackText: "Spacecraft assembly stage complete.",
  },

  // LAUNCH PAD
  {
    id: "launch.enter_complex",
    world: "launch",
    category: "launch_pad",
    speakerId: "command",
    priority: "mission",
    dedupeWindowMs: 4000,
    mood: "normal",
    enTemplate: () => "Wildarion Launch Complex active. Complete training, fault checks, and countdown.",
    taTemplate: () => "வில்டாரியன் ஏவுதளம் தயார் நிலையில் உள்ளது.",
    fallbackText: "Launch complex active.",
  },
  {
    id: "launch.start_training",
    world: "launch",
    category: "launch_pad",
    speakerId: "gautham",
    priority: "command",
    dedupeWindowMs: 3000,
    mood: "normal",
    enTemplate: () => "Launching astronaut qualification simulation. Stay sharp, Rex.",
    taTemplate: () => "விண்வெளி வீரர் பயிற்சி தொடங்குகிறது.",
    fallbackText: "Training simulation started.",
  },
  {
    id: "launch.complete_qualification",
    world: "launch",
    category: "launch_pad",
    speakerId: "mitu",
    priority: "mission",
    dedupeWindowMs: 4000,
    mood: "excited",
    enTemplate: () => "Qualification passed! Flight telemetry looks rock solid, Rex.",
    taTemplate: () => "தகுதித் தேர்வு வெற்றி! டெலிமெட்ரி சிறப்பாக உள்ளது.",
    fallbackText: "Qualification challenge completed.",
  },
  {
    id: "launch.fault_detected",
    world: "launch",
    category: "launch_pad",
    speakerId: "command",
    priority: "critical",
    dedupeWindowMs: 4500,
    mood: "warning",
    enTemplate: (c) =>
      `Warning. Critical launch fault detected${c.faultName ? `: ${c.faultName}` : ""}. Inspect and repair immediately.`,
    taTemplate: () => "எச்சரிக்கை! ஏவுதளத்தில் முக்கிய கோளாறு கண்டறியப்பட்டது.",
    fallbackText: "Critical launch fault detected.",
  },
  {
    id: "launch.fault_repaired",
    world: "launch",
    category: "launch_pad",
    speakerId: "gautham",
    priority: "mission",
    dedupeWindowMs: 3500,
    mood: "normal",
    enTemplate: (c) =>
      `Fault cleared${c.faultName ? `: ${c.faultName}` : ""}. Pad systems nominal.`,
    taTemplate: () => "கோளாறு சரிசெய்யப்பட்டது. அமைப்புகள் சீராக உள்ளன.",
    fallbackText: "Launch fault repaired.",
  },
  {
    id: "launch.start_countdown",
    world: "launch",
    category: "launch_pad",
    speakerId: "command",
    priority: "critical",
    dedupeWindowMs: 4500,
    mood: "excited",
    enTemplate: () => "All systems green. Initiating Wildarion rocket launch sequence!",
    taTemplate: () => "அனைத்து அமைப்புகளும் தயார். ராக்கெட் ஏவுதல் தொடங்குகிறது!",
    fallbackText: "Launch sequence initiated.",
  },
  {
    id: "launch.complete_stage",
    world: "launch",
    category: "launch_pad",
    speakerId: "command",
    priority: "mission",
    dedupeWindowMs: 2200,
    mood: "normal",
    enTemplate: (c) =>
      `Launch stage ${c.launchStage ?? 1} of 20 confirmed.`,
    taTemplate: (c) =>
      `ஏவுதல் நிலை ${c.launchStage ?? 1} / 20 உறுதி செய்யப்பட்டது.`,
    fallbackText: "Launch stage confirmed.",
  },

  // ORBIT
  {
    id: "orbit.enter_cockpit",
    world: "orbit",
    category: "orbit",
    speakerId: "command",
    priority: "mission",
    dedupeWindowMs: 4500,
    mood: "normal",
    enTemplate: () => "Orbital insertion complete. Welcome to the Wildarion command cockpit, Rex.",
    taTemplate: () => "சுற்றுப்பாதை நுழைவு நிறைவு. காக்பிட்டிற்கு வரவேற்கிறோம், ரெக்ஸ்.",
    fallbackText: "Entered Orbit cockpit.",
  },
  {
    id: "orbit.flight_control",
    world: "orbit",
    category: "orbit",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: (c) =>
      `Flight system engaged: ${c.settingLabel ?? "RCS Thrusters"}.`,
    taTemplate: (c) =>
      `விமானக் கட்டுப்பாடு இயக்கப்பட்டது: ${c.settingLabel ?? "RCS"}.`,
    fallbackText: "Orbit flight control active.",
  },
  {
    id: "orbit.complete_objective",
    world: "orbit",
    category: "orbit",
    speakerId: "mitu",
    priority: "mission",
    dedupeWindowMs: 3500,
    mood: "excited",
    enTemplate: () => "Orbital telemetry verified! Trans-Lunar Injection corridor is clear.",
    taTemplate: () => "சுற்றுப்பாதை இலக்கு முடிந்தது! நிலவுப் பாதை தயார்.",
    fallbackText: "Orbit objective completed.",
  },

  // MOON WORLD
  {
    id: "moon.enter_world",
    world: "moon",
    category: "moon_world",
    speakerId: "command",
    priority: "mission",
    dedupeWindowMs: 5000,
    mood: "normal",
    enTemplate: () => "Touchdown confirmed at the 2400-meter Lunar Settlement. Suit oxygen nominal.",
    taTemplate: () => "நிலவு தளத்தில் தரையிறக்கம் உறுதி செய்யப்பட்டது.",
    fallbackText: "Entered Moon World.",
  },
  {
    id: "moon.activate_thruster",
    world: "moon",
    category: "moon_world",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 3000,
    mood: "driving",
    enTemplate: () => "Low-gravity EVA thrusters engaged.",
    taTemplate: () => "குறைந்த ஈர்ப்பு உந்துதல் இயக்கப்பட்டது.",
    fallbackText: "Lunar thrusters active.",
  },
  {
    id: "moon.collect_resource",
    world: "moon",
    category: "moon_world",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "excited",
    enTemplate: (c) =>
      `Lunar sample secured${c.locationName ? `: ${c.locationName}` : ""}.`,
    taTemplate: () => "நிலவு வளம் சேகரிக்கப்பட்டது.",
    fallbackText: "Lunar resource collected.",
  },
  {
    id: "moon.cook_dish",
    world: "moon",
    category: "moon_world",
    speakerId: "losh",
    priority: "dialogue",
    dedupeWindowMs: 3500,
    mood: "excited",
    enTemplate: (c) =>
      `Paati's kitchen smells amazing! ${c.dishName ?? "Fresh lunar dish"} is ready.`,
    taTemplate: (c) =>
      `பாட்டியின் சமையலறையில் ${c.dishName ?? "சிறப்பு உணவு"} தயார்!`,
    fallbackText: "Lunar dish cooked.",
  },
  {
    id: "moon.interact_pet",
    world: "moon",
    category: "moon_world",
    speakerId: "losh",
    priority: "dialogue",
    dedupeWindowMs: 3500,
    mood: "normal",
    enTemplate: () => "Your lunar companion is happy and energized!",
    taTemplate: () => "உங்கள் நிலவு தோழன் மகிழ்ச்சியாக உள்ளான்!",
    fallbackText: "Pet interaction complete.",
  },
  {
    id: "moon.survival_alert",
    world: "moon",
    category: "moon_world",
    speakerId: "command",
    priority: "critical",
    dedupeWindowMs: 6000,
    mood: "warning",
    enTemplate: () => "Alert! Check oxygen and suit energy levels.",
    taTemplate: () => "எச்சரிக்கை! ஆக்ஸிஜன் மற்றும் சக்தி அளவை சரிபார்க்கவும்.",
    fallbackText: "Lunar survival alert.",
  },

  // MENU & SETTINGS
  {
    id: "system.open_menu",
    world: "global",
    category: "menu_settings",
    speakerId: "command",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: () => "Command menu open.",
    taTemplate: () => "கட்டளைப் பட்டியல் திறக்கப்பட்டது.",
    fallbackText: "Menu opened.",
  },
  {
    id: "system.pause",
    world: "global",
    category: "menu_settings",
    speakerId: "command",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: () => "Expedition paused.",
    taTemplate: () => "பயணம் இடைநிறுத்தப்பட்டது.",
    fallbackText: "Game paused.",
  },
  {
    id: "system.resume",
    world: "global",
    category: "menu_settings",
    speakerId: "rex",
    priority: "command",
    dedupeWindowMs: 2500,
    mood: "normal",
    enTemplate: () => "Expedition resumed. Back in action.",
    taTemplate: () => "பயணம் தொடர்கிறது.",
    fallbackText: "Expedition resumed.",
  },
  {
    id: "system.change_setting",
    world: "global",
    category: "menu_settings",
    speakerId: "gautham",
    priority: "command",
    dedupeWindowMs: 2000,
    mood: "normal",
    enTemplate: (c) =>
      `Updated ${c.settingLabel ?? "preferences"} and saved to your profile.`,
    taTemplate: (c) =>
      `${c.settingLabel ?? "அமைப்புகள்"} சேமிக்கப்பட்டன.`,
    fallbackText: "Settings updated.",
  },
  {
    id: "system.toggle_voice",
    world: "global",
    category: "menu_settings",
    speakerId: "command",
    priority: "command",
    dedupeWindowMs: 1500,
    mood: "normal",
    enTemplate: (c) => `Voice feedback ${c.settingLabel ?? "updated"}.`,
    taTemplate: (c) => `குரல் உதவி ${c.settingLabel ?? "மாற்றப்பட்டது"}.`,
    fallbackText: "Voice feedback toggled.",
  },
];

export function resolveVoiceCommandResponse(
  commandId: string,
  ctx: VoiceCommandContext = {}
): ResolvedVoiceCommand | null {
  const def = VOICE_COMMAND_REGISTRY.find((c) => c.id === commandId);
  if (!def) return null;
  const lang = ctx.language ?? "en";
  const enText = def.enTemplate(ctx).trim() || def.fallbackText;
  const taText = def.taTemplate(ctx).trim() || enText;
  const text = lang === "ta" ? taText : enText;
  return {
    commandId: def.id,
    speakerId: def.speakerId,
    speakerLabel: SPEAKER_DISPLAY_LABELS[def.speakerId],
    priority: def.priority,
    mood: def.mood,
    text,
    enText,
    taText,
    dedupeKey: `${def.id}:${text}`,
    dedupeWindowMs: def.dedupeWindowMs,
  };
}

// ============================================================================
// DIALOGUE PRIORITY QUEUE WITH DUPLICATE SUPPRESSION & INTERRUPTION
// ============================================================================

export interface QueuedVoiceItem extends ResolvedVoiceCommand {
  enqueuedAtMs: number;
}

export class VoiceDialogueQueue {
  private current: QueuedVoiceItem | null = null;
  private queue: QueuedVoiceItem[] = [];
  private recentPlayed = new Map<string, number>();
  private lastImportant: ResolvedVoiceCommand | null = null;

  public enqueue(
    cmd: ResolvedVoiceCommand,
    nowMs = Date.now()
  ): { action: "speak_now" | "queued" | "suppressed"; interruptCurrent: boolean; item?: QueuedVoiceItem } {
    const lastTs = this.recentPlayed.get(cmd.dedupeKey);
    if (lastTs !== undefined && nowMs - lastTs < cmd.dedupeWindowMs) {
      return { action: "suppressed", interruptCurrent: false };
    }

    const item: QueuedVoiceItem = { ...cmd, enqueuedAtMs: nowMs };
    if (cmd.priority === "critical" || cmd.priority === "mission") {
      this.lastImportant = cmd;
    }

    const incomingWeight = VOICE_PRIORITY_WEIGHT[cmd.priority];

    if (!this.current) {
      this.current = item;
      this.recentPlayed.set(cmd.dedupeKey, nowMs);
      return { action: "speak_now", interruptCurrent: false, item };
    }

    const currentWeight = VOICE_PRIORITY_WEIGHT[this.current.priority];
    if (cmd.priority === "critical" || incomingWeight > currentWeight) {
      this.current = item;
      this.recentPlayed.set(cmd.dedupeKey, nowMs);
      return { action: "speak_now", interruptCurrent: true, item };
    }

    // Never queue low-priority chatter behind mission/dialogue bursts if queue already has >= 2 items
    if (cmd.priority === "chatter" && this.queue.length >= 1) {
      return { action: "suppressed", interruptCurrent: false };
    }

    this.queue.push(item);
    this.queue.sort((a, b) => VOICE_PRIORITY_WEIGHT[b.priority] - VOICE_PRIORITY_WEIGHT[a.priority]);
    if (this.queue.length > 4) this.queue.length = 4;
    return { action: "queued", interruptCurrent: false, item };
  }

  public finishCurrent(nowMs = Date.now()): QueuedVoiceItem | null {
    const next = this.queue.shift() ?? null;
    this.current = next;
    if (next) {
      this.recentPlayed.set(next.dedupeKey, nowMs);
    }
    return next;
  }

  public clear() {
    this.current = null;
    this.queue = [];
  }

  public getCurrent(): QueuedVoiceItem | null {
    return this.current;
  }

  public getQueueLength(): number {
    return this.queue.length;
  }

  public getLastImportantAnnouncement(): ResolvedVoiceCommand | null {
    return this.lastImportant;
  }
}

// ============================================================================
// PERSISTENT VOICE & COMMUNICATION SETTINGS
// ============================================================================

export const VOICE_SETTINGS_STORAGE_KEY = "moonpaati_voice_settings_v1";

export interface VoiceSettingsState {
  voiceFeedbackEnabled: boolean;
  subtitlesEnabled: boolean;
  ambientMuted: boolean;
  language: "en" | "ta";
  masterVoiceVolume: number;
  dialogueVolume: number;
  commandVolume: number;
  dialogueSpeed: number;
}

export function createDefaultVoiceSettings(): VoiceSettingsState {
  return {
    voiceFeedbackEnabled: true,
    subtitlesEnabled: true,
    ambientMuted: false,
    language: "en",
    masterVoiceVolume: 0.9,
    dialogueVolume: 1.0,
    commandVolume: 0.9,
    dialogueSpeed: 1.0,
  };
}

export function migrateVoiceSettings(raw: unknown): VoiceSettingsState {
  const def = createDefaultVoiceSettings();
  if (!raw || typeof raw !== "object") return def;
  const r = raw as Partial<VoiceSettingsState>;
  const clamp01 = (v: unknown, fb: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fb;
  return {
    voiceFeedbackEnabled: typeof r.voiceFeedbackEnabled === "boolean" ? r.voiceFeedbackEnabled : def.voiceFeedbackEnabled,
    subtitlesEnabled: typeof r.subtitlesEnabled === "boolean" ? r.subtitlesEnabled : def.subtitlesEnabled,
    ambientMuted: typeof r.ambientMuted === "boolean" ? r.ambientMuted : def.ambientMuted,
    language: r.language === "ta" ? "ta" : "en",
    masterVoiceVolume: clamp01(r.masterVoiceVolume, def.masterVoiceVolume),
    dialogueVolume: clamp01(r.dialogueVolume, def.dialogueVolume),
    commandVolume: clamp01(r.commandVolume, def.commandVolume),
    dialogueSpeed:
      typeof r.dialogueSpeed === "number" && Number.isFinite(r.dialogueSpeed)
        ? Math.max(0.8, Math.min(1.25, r.dialogueSpeed))
        : def.dialogueSpeed,
  };
}

// ============================================================================
// AUTOMATED VOICE COVERAGE AUDIT
// ============================================================================

export const REQUIRED_VOICE_CATEGORIES: ReadonlyArray<VoiceCommandCategory> = [
  "earth_world",
  "expedition",
  "launch_pad",
  "orbit",
  "moon_world",
  "menu_settings",
];

export interface VoiceCoverageAuditReport {
  totalCommands: number;
  coveredCommands: number;
  coveredCategories: VoiceCommandCategory[];
  missingCategories: VoiceCommandCategory[];
  byWorld: Record<string, number>;
  bySpeaker: Record<string, number>;
}

export function auditVoiceCommandCoverage(
  requiredCategories: ReadonlyArray<VoiceCommandCategory> = REQUIRED_VOICE_CATEGORIES
): VoiceCoverageAuditReport {
  const byWorld: Record<string, number> = {};
  const bySpeaker: Record<string, number> = {};
  const catSet = new Set<VoiceCommandCategory>();
  let coveredCommands = 0;

  for (const cmd of VOICE_COMMAND_REGISTRY) {
    byWorld[cmd.world] = (byWorld[cmd.world] ?? 0) + 1;
    bySpeaker[cmd.speakerId] = (bySpeaker[cmd.speakerId] ?? 0) + 1;
    const en = cmd.enTemplate({}).trim();
    const ta = cmd.taTemplate({}).trim();
    if (en.length > 0 && ta.length > 0 && cmd.fallbackText.length > 0) {
      coveredCommands += 1;
      catSet.add(cmd.category);
    }
  }

  const coveredCategories = Array.from(catSet);
  const missingCategories = requiredCategories.filter((c) => !catSet.has(c));

  return {
    totalCommands: VOICE_COMMAND_REGISTRY.length,
    coveredCommands,
    coveredCategories,
    missingCategories,
    byWorld,
    bySpeaker,
  };
}
