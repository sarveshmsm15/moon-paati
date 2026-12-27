"use client";

import React, { useMemo, useState } from "react";
import {
  BOT_VIPE_MODULES,
  CHALLENGE_TEMPLATES,
  HUNT_ENEMY_FAMILIES,
  HUNT_EQUIPMENT,
  HUNT_ITEMS,
  HUNT_MINING_NODES,
  HUNT_WORLD_EVENTS,
  HUNT_ZONES,
  SKETCHFAB_ASSET_AUDIT,
  HUNT_STORY_CHAPTERS,
  evaluatePaatiDelivery,
  generateSecurityPuzzle,
  type ChallengeTemplateDef,
  type HuntEnemyFamily,
  type HuntItemCategory,
  type HuntProgressState,
  type HuntRarity,
  type HuntStoryChapterDef,
} from "@moon-paati/game-core";
import { getAssetPath } from "@/lib/assetPath";
import { playSfx } from "@/lib/audio";
import {
  Compass,
  Crosshair,
  Gem,
  Lock,
  Navigation,
  Pickaxe,
  Radar,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from "lucide-react";

type HuntTab =
  | "quests"
  | "challenges"
  | "bosses"
  | "mining"
  | "stealth"
  | "inventory"
  | "scanner"
  | "assets";

interface IngredientHuntModalProps {
  inventory: Record<string, number>;
  coins: number;
  playerPos: { x: number; y: number; z: number };
  progress: HuntProgressState;
  onAddItems: (items: Record<string, number>) => void;
  onSpendCoins: (amount: number) => boolean;
  onReward: (xp: number, coins: number, msg: string) => void;
  onUpdateProgress: (updater: (prev: HuntProgressState) => HuntProgressState) => void;
  onSetWaypoint: (pos: [number, number, number], label: string) => void;
  onClose: () => void;
}

const RARITY_STYLES: Record<HuntRarity, string> = {
  common: "bg-slate-500/20 border-slate-400/40 text-slate-200",
  rare: "bg-sky-500/20 border-sky-400/50 text-sky-200",
  legendary: "bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-200",
};

const CATEGORY_LABELS: { id: "all" | HuntItemCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "vegetables", label: "Vegetables" },
  { id: "fruits", label: "Fruits" },
  { id: "minerals", label: "Minerals" },
  { id: "treasures", label: "Treasures" },
  { id: "alien_drops", label: "Alien Drops" },
  { id: "mission_items", label: "Mission Items" },
];

export function IngredientHuntModal({
  inventory,
  coins,
  playerPos,
  progress,
  onAddItems,
  onSpendCoins,
  onReward,
  onUpdateProgress,
  onSetWaypoint,
  onClose,
}: IngredientHuntModalProps) {
  const [tab, setTab] = useState<HuntTab>("quests");
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    progress.activeChapterId ?? HUNT_STORY_CHAPTERS[0].id
  );
  const [challengeFilter, setChallengeFilter] = useState<string>("All");
  const [invCategory, setInvCategory] = useState<"all" | HuntItemCategory>("all");
  const [invSearch, setInvSearch] = useState("");
  const [paatiToast, setPaatiToast] = useState("");

  // Interactive mining state
  const [mineProgress, setMineProgress] = useState<Record<string, number>>({});

  // Interactive Stealth Vault Hacking Puzzle state
  const [vaultSeed, setVaultSeed] = useState(17);
  const puzzle = useMemo(() => generateSecurityPuzzle(vaultSeed), [vaultSeed]);
  const [enteredCode, setEnteredCode] = useState<number[]>([]);
  const [detection, setDetection] = useState(18);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);

  // Interactive 3-Phase Boss Encounter state
  const [activeBoss, setActiveBoss] = useState<HuntEnemyFamily | null>(null);
  const [bossHp, setBossHp] = useState(0);
  const [playerFightHp, setPlayerFightHp] = useState(100);
  const [playerFightEnergy, setPlayerFightEnergy] = useState(100);
  const [shieldActive, setShieldActive] = useState(false);
  const [bossStunTurns, setBossStunTurns] = useState(0);
  const [bossLog, setBossLog] = useState<string>("");

  const itemMap = useMemo(() => new Map(HUNT_ITEMS.map((i) => [i.id, i])), []);

  const selectedChapter: HuntStoryChapterDef = useMemo(
    () => HUNT_STORY_CHAPTERS.find((c) => c.id === selectedChapterId) ?? HUNT_STORY_CHAPTERS[0],
    [selectedChapterId]
  );

  const deliveryCheck = useMemo(
    () => evaluatePaatiDelivery(selectedChapter, inventory, progress),
    [selectedChapter, inventory, progress]
  );

  const blasterLvl = progress.equipmentLevels["eq_blaster"] ?? 1;
  const plasmaLvl = progress.equipmentLevels["eq_plasma"] ?? 0;
  const shieldLvl = progress.equipmentLevels["eq_shield"] ?? 0;
  const laserLvl = progress.equipmentLevels["eq_laser"] ?? 1;
  const scannerLvl = progress.equipmentLevels["eq_scanner"] ?? 1;
  const scanRange = 220 + (scannerLvl - 1) * 60 + (progress.unlockedBotModules.includes("bv_scanner") ? 120 : 0);

  const handleDeliverChapter = (ch: HuntStoryChapterDef) => {
    const check = evaluatePaatiDelivery(ch, inventory, progress);
    if (!check.canDeliver) {
      playSfx("error");
      setPaatiToast(
        check.alreadyCompleted
          ? "Already delivered! Next chapter unlocked."
          : `Missing items/objectives! Bring all required ingredients first.`
      );
      return;
    }

    onUpdateProgress((prev) => {
      if (prev.completedChapterIds.includes(ch.id)) return prev;
      const nextChapter = HUNT_STORY_CHAPTERS.find((c) => c.chapter === ch.chapter + 1);
      return {
        ...prev,
        activeChapterId: nextChapter ? nextChapter.id : ch.id,
        completedChapterIds: [...prev.completedChapterIds, ch.id],
        chapterStatus: {
          ...prev.chapterStatus,
          [ch.id]: "COMPLETED",
          ...(nextChapter ? { [nextChapter.id]: "ACCEPTED" as const } : {}),
        },
        unlockedRecipes: prev.unlockedRecipes.includes(ch.unlocksRecipe)
          ? prev.unlockedRecipes
          : [...prev.unlockedRecipes, ch.unlocksRecipe],
      };
    });

    onReward(ch.rewardXp, ch.rewardCoins, `🍲 ${ch.recipeName} delivered to Paati! +${ch.rewardCoins} 🪙`);
    setPaatiToast(ch.thunglishComplete);
    playSfx("success");
  };

  const handleMineNode = (nodeId: string, itemId: string, hardness: number, yieldQty: number) => {
    const step = 28 + laserLvl * 16 + (progress.unlockedBotModules.includes("bv_mining") ? 14 : 0);
    const next = Math.min(100, (mineProgress[nodeId] ?? 0) + Math.round(step / Math.max(1, hardness * 0.5)));
    playSfx("click");

    if (next >= 100) {
      const bonusYield = progress.unlockedBotModules.includes("bv_mining") ? 1 : 0;
      const total = yieldQty + bonusYield;
      onAddItems({ [itemId]: total });
      onUpdateProgress((prev) => ({
        ...prev,
        completedObjectives: {
          ...prev.completedObjectives,
          ...(itemId === "iron_ore" ? { obj_ch2_mine: true } : {}),
        },
        minedNodeIds: prev.minedNodeIds.includes(nodeId) ? prev.minedNodeIds : [...prev.minedNodeIds, nodeId],
      }));
      const def = itemMap.get(itemId);
      onReward(45, 20, `⛏️ Extracted ${total}× ${def?.name ?? itemId}!`);
      setMineProgress((p) => ({ ...p, [nodeId]: 0 }));
    } else {
      setMineProgress((p) => ({ ...p, [nodeId]: next }));
    }
  };

  const handleHarvestCrop = (itemId: string) => {
    onAddItems({ [itemId]: 1 });
    onUpdateProgress((prev) => ({
      ...prev,
      completedObjectives: {
        ...prev.completedObjectives,
        obj_ch1_crop: true,
      },
    }));
    const def = itemMap.get(itemId);
    playSfx("success");
    onReward(25, 10, `${def?.icon ?? "🌿"} Harvested ${def?.name ?? itemId}!`);
  };

  const handleVaultDigit = (digit: number) => {
    if (vaultUnlocked || enteredCode.length >= 4) return;
    playSfx("click");
    const next = [...enteredCode, digit];
    setEnteredCode(next);
    if (next.length === 4) {
      const match = next.every((val, idx) => val === puzzle.code[idx]);
      if (match) {
        setVaultUnlocked(true);
        setDetection((d) => Math.max(0, d - 15));
        onAddItems({ ancient_spice: 1, ancient_gold_relic: 1, gold_ore: 1 });
        onUpdateProgress((prev) => ({
          ...prev,
          vaultsCleared: prev.vaultsCleared.includes(`vault_${vaultSeed}`)
            ? prev.vaultsCleared
            : [...prev.vaultsCleared, `vault_${vaultSeed}`],
          completedObjectives: { ...prev.completedObjectives, obj_ch4_vault: true },
        }));
        onReward(260, 180, "🔐 Ancient Vault cracked! Claimed Ancient Spice & Gold Relic!");
      } else {
        playSfx("error");
        setDetection((d) => Math.min(100, d + 22));
        setEnteredCode([]);
      }
    }
  };

  const startBossFight = (enemy: HuntEnemyFamily) => {
    setActiveBoss(enemy);
    setBossHp(enemy.maxHp);
    setPlayerFightHp(100);
    setPlayerFightEnergy(100);
    setShieldActive(false);
    setBossStunTurns(0);
    setBossLog(`${enemy.name} awakened! Watch for its ${enemy.weakPoint}.`);
    playSfx("click");
  };

  const runBossAction = (action: "blaster" | "plasma" | "stun" | "shield" | "emp" | "dodge") => {
    if (!activeBoss || bossHp <= 0 || playerFightHp <= 0) return;

    let dmg = 0;
    let energyDelta = 12;
    let newStun = Math.max(0, bossStunTurns - 1);
    let shielding = false;
    let note = "";

    if (action === "blaster") {
      dmg = 28 + blasterLvl * 14;
      energyDelta = -8;
      note = `Energy Blaster hit weak point for ${dmg}!`;
    } else if (action === "plasma") {
      if (playerFightEnergy < 18) return setBossLog("Low energy! Use Dodge or wait to recharge.");
      dmg = 54 + plasmaLvl * 24;
      energyDelta = -18;
      note = `Plasma Launcher blasted armor for ${dmg}!`;
    } else if (action === "stun") {
      if (playerFightEnergy < 12) return setBossLog("Need 12 energy for Stun Device.");
      dmg = 16;
      newStun = 2;
      energyDelta = -12;
      note = `${activeBoss.name} stunned for 2 turns!`;
    } else if (action === "emp") {
      if (playerFightEnergy < 22) return setBossLog("Need 22 energy for EMP Pulse.");
      dmg = 42;
      newStun = 1;
      energyDelta = -22;
      note = `EMP shattered crystal barrier for ${dmg}!`;
    } else if (action === "shield") {
      shielding = true;
      energyDelta = -10;
      note = "Energy Shield raised! Next hit heavily reduced.";
    } else {
      energyDelta = 26;
      note = "Evaded attack & recharged +26 Energy!";
    }

    const nextBossHp = Math.max(0, bossHp - dmg);
    setBossHp(nextBossHp);
    setPlayerFightEnergy((e) => Math.max(0, Math.min(100, e + energyDelta)));
    setShieldActive(shielding);
    setBossStunTurns(newStun);

    if (nextBossHp <= 0) {
      const drops: Record<string, number> = {};
      for (const d of activeBoss.drops) drops[d] = 1;
      onAddItems(drops);
      onUpdateProgress((prev) => ({
        ...prev,
        defeatedBossIds: prev.defeatedBossIds.includes(activeBoss.id)
          ? prev.defeatedBossIds
          : [...prev.defeatedBossIds, activeBoss.id],
        completedObjectives: {
          ...prev.completedObjectives,
          ...(activeBoss.id === "crystal_guardian" ? { obj_ch3_boss: true } : {}),
          ...(activeBoss.id === "alien_queen" ? { obj_ch6_boss: true } : {}),
        },
      }));
      onReward(
        activeBoss.isBoss ? 480 : 180,
        activeBoss.isBoss ? 260 : 95,
        `🏆 Defeated ${activeBoss.name}! Dropped ${activeBoss.drops.map((d) => itemMap.get(d)?.name ?? d).join(", ")}.`
      );
      setBossLog(`VICTORY! ${activeBoss.name} retreated and dropped rare loot!`);
      playSfx("success");
      return;
    }

    // Enemy counter-turn if not stunned & not dodging
    let counterMsg = "";
    if (newStun > 0) {
      counterMsg = " Enemy stunned!";
    } else if (action === "dodge") {
      counterMsg = " Clean evade!";
    } else {
      const blockPct = shielding ? Math.min(0.85, 0.55 + shieldLvl * 0.08) : 0;
      const botMitigate = progress.unlockedBotModules.includes("bv_shield") ? 0.15 : 0;
      const hit = Math.max(2, Math.round(activeBoss.damage * (1 - blockPct) * (1 - botMitigate)));
      setPlayerFightHp((hp) => Math.max(0, hp - hit));
      counterMsg = ` ${activeBoss.name} countered for ${hit}!`;
    }
    setBossLog(note + counterMsg);
    playSfx("click");
  };

  const handleCompleteChallenge = (ch: ChallengeTemplateDef) => {
    if (progress.completedChallengeIds.includes(ch.id)) {
      const z = HUNT_ZONES.find((zn) => zn.id === ch.zoneId);
      if (z) onSetWaypoint(z.pos, z.name);
      return;
    }
    if (ch.rewardItemId) onAddItems({ [ch.rewardItemId]: 1 });
    onUpdateProgress((prev) => ({
      ...prev,
      completedChallengeIds: [...prev.completedChallengeIds, ch.id],
    }));
    onReward(ch.rewardXp, ch.rewardCoins, `🎯 Completed ${ch.title}! +${ch.rewardCoins} 🪙`);
    playSfx("success");
  };

  const filteredChallenges = CHALLENGE_TEMPLATES.filter(
    (c) => challengeFilter === "All" || c.difficulty === challengeFilter
  );

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return HUNT_ITEMS.filter((item) => {
      if (invCategory !== "all" && item.category !== invCategory) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.sourceZone.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [invCategory, invSearch]);

  const scannerTargets = useMemo(() => {
    const targets = [
      ...HUNT_ZONES.map((z) => ({
        id: z.id,
        label: z.name,
        kind: z.biome,
        pos: z.pos,
        color: z.accent,
        dist: Math.round(Math.hypot(playerPos.x - z.pos[0], playerPos.z - z.pos[2])),
      })),
      ...HUNT_MINING_NODES.map((n) => ({
        id: n.id,
        label: n.label,
        kind: `${n.rarity.toUpperCase()} MINERAL`,
        pos: n.pos,
        color: "#38bdf8",
        dist: Math.round(Math.hypot(playerPos.x - n.pos[0], playerPos.z - n.pos[2])),
      })),
    ];
    return targets.sort((a, b) => a.dist - b.dist);
  }, [playerPos.x, playerPos.z]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-3xl border border-white/15 bg-[#070b18]/95 text-white shadow-[0_28px_90px_rgba(124,58,237,0.35)] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#1d1035] via-[#0b1024] to-[#081b2e]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e879f9]">
              Great Lunar Ingredient Hunt • Ch.{progress.completedChapterIds.length + 1}/6
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold italic uppercase tracking-tight">
              Paati&apos;s Expedition Command
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-200">
              🪙 {coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
              aria-label="Close Hunt Hub"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-3 sm:px-5 py-2 border-b border-white/10 flex gap-1.5 overflow-x-auto bg-black/40">
          {([
            { id: "quests", label: "Paati Quests", icon: Sparkles },
            { id: "challenges", label: "Challenges (20)", icon: Crosshair },
            { id: "bosses", label: "Bosses & Aliens", icon: Swords },
            { id: "mining", label: "Mining & Crops", icon: Pickaxe },
            { id: "stealth", label: "Stealth Vault", icon: Lock },
            { id: "inventory", label: "Inventory & Gear", icon: Gem },
            { id: "scanner", label: "Scanner", icon: Radar },
            { id: "assets", label: "Assets", icon: Compass },
          ] as const).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playSfx("click");
                  setTab(t.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                  tab === t.id
                    ? "bg-gradient-to-r from-[#3b82f6] to-[#a855f7] text-white shadow-lg"
                    : "bg-white/5 text-white/70 hover:text-white border border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* TAB 1: PAATI STORY QUESTS */}
          {tab === "quests" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 space-y-2">
                {HUNT_STORY_CHAPTERS.map((ch) => {
                  const done = progress.completedChapterIds.includes(ch.id);
                  const locked =
                    ch.prerequisiteChapter !== null &&
                    !progress.completedChapterIds.includes(
                      HUNT_STORY_CHAPTERS[ch.prerequisiteChapter - 1].id
                    );
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChapterId(ch.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                        selectedChapterId === ch.id
                          ? "bg-purple-600/25 border-purple-400/70"
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] uppercase font-bold">
                        <span className="text-[#e879f9]">Chapter {ch.chapter}</span>
                        <span className={done ? "text-emerald-300" : locked ? "text-slate-400" : "text-amber-300"}>
                          {done ? "COMPLETED" : locked ? "LOCKED" : "ACTIVE"}
                        </span>
                      </div>
                      <div className="font-bold text-sm mt-1">{ch.title}</div>
                      <div className="text-[11px] text-white/60">{ch.recipeName} • {ch.recipeTier}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-[#38bdf8] font-semibold">
                      {selectedChapter.subtitle}
                    </div>
                    <h3 className="text-2xl font-extrabold italic uppercase">{selectedChapter.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const z = HUNT_ZONES.find((zn) => zn.id === selectedChapter.destinationZoneId);
                      if (z) {
                        onSetWaypoint(z.pos, z.name);
                        onClose();
                      }
                    }}
                    className="px-3.5 py-2 rounded-full bg-sky-500/20 border border-sky-400/50 text-xs font-bold text-sky-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Track Zone
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-black/40 border border-purple-400/30 space-y-1">
                  <div className="text-[11px] font-bold text-amber-300">👵 PAATI SAYS:</div>
                  <p className="text-sm text-white/95 italic">&ldquo;{selectedChapter.thunglishBrief}&rdquo;</p>
                  <p className="text-xs text-white/60">{selectedChapter.englishBrief}</p>
                </div>

                {/* Required Ingredients Checklist */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                    Required Ingredients (Strictly Checked)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {Object.entries(selectedChapter.requiredItems).map(([id, need]) => {
                      const def = itemMap.get(id);
                      const have = inventory[id] ?? 0;
                      const ok = have >= need;
                      return (
                        <div
                          key={id}
                          className={`p-3 rounded-xl border flex items-center justify-between ${
                            ok
                              ? "bg-emerald-500/15 border-emerald-400/50"
                              : "bg-rose-500/10 border-rose-400/35"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{def?.icon ?? "📦"}</span>
                            <div>
                              <div className="text-xs font-bold">{def?.name ?? id}</div>
                              <div className="text-[10px] text-white/55">{def?.sourceZone}</div>
                            </div>
                          </div>
                          <span className={`text-xs font-bold ${ok ? "text-emerald-300" : "text-rose-300"}`}>
                            {have}/{need}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Required Objectives */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                    Required Mission Objectives
                  </div>
                  <div className="space-y-2">
                    {selectedChapter.requiredObjectives.map((obj) => {
                      const ok = Boolean(progress.completedObjectives[obj.id]);
                      return (
                        <div
                          key={obj.id}
                          className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${
                            ok
                              ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-200"
                              : "bg-white/5 border-white/10 text-white/80"
                          }`}
                        >
                          <span>{obj.label}</span>
                          <span className="font-bold">{ok ? "DONE" : "PENDING"}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {paatiToast && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-100">
                    {paatiToast}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="text-xs text-white/70">
                    Reward: <b className="text-amber-300">+{selectedChapter.rewardCoins} 🪙</b> •{" "}
                    <b className="text-sky-300">+{selectedChapter.rewardXp} XP</b>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeliverChapter(selectedChapter)}
                    disabled={!deliveryCheck.canDeliver}
                    className={`px-6 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition ${
                      deliveryCheck.canDeliver
                        ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-black hover:brightness-110 cursor-pointer"
                        : "bg-white/10 text-white/40 cursor-not-allowed border border-white/10"
                    }`}
                  >
                    {deliveryCheck.alreadyCompleted
                      ? "Chapter Completed ✓"
                      : deliveryCheck.canDeliver
                      ? "Deliver Ingredients to Paati 🚀"
                      : "Missing Requirements"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 20 PLAYABLE CHALLENGES */}
          {tab === "challenges" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {["All", "Easy", "Medium", "Hard", "Expert", "Legendary"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setChallengeFilter(d)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                      challengeFilter === d
                        ? "bg-purple-600 text-white"
                        : "bg-white/5 text-white/70 border border-white/10"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredChallenges.map((ch) => {
                  const done = progress.completedChallengeIds.includes(ch.id);
                  return (
                    <div key={ch.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase mb-1">
                          <span className="text-[#38bdf8]">{ch.code} • {ch.difficulty}</span>
                          <span className="text-white/50">{ch.timeLimitSec}s</span>
                        </div>
                        <h4 className="font-bold text-sm">{ch.title}</h4>
                        <p className="text-xs text-white/65 mt-1">{ch.description}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <span className="text-[11px] text-amber-300 font-semibold">+{ch.rewardCoins} 🪙</span>
                        <button
                          type="button"
                          onClick={() => handleCompleteChallenge(ch)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                            done
                              ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                              : "bg-gradient-to-r from-[#3b82f6] to-[#a855f7] text-white"
                          }`}
                        >
                          {done ? "Track Zone" : "Claim Run"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: BOSSES & ALIEN ECOSYSTEM */}
          {tab === "bosses" && (
            <div className="space-y-5">
              {activeBoss && (
                <div className="rounded-2xl border border-fuchsia-400/50 bg-gradient-to-br from-[#1f0a2f] to-[#081526] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-fuchsia-300 font-bold">
                        Live {activeBoss.isBoss ? "3-Phase Boss" : "Combat"} Encounter
                      </div>
                      <h3 className="text-xl font-extrabold uppercase italic">{activeBoss.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveBoss(null)}
                      className="text-xs px-3 py-1 rounded-full bg-white/10 cursor-pointer"
                    >
                      Exit Arena
                    </button>
                  </div>

                  {/* Boss HP Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{activeBoss.name} HP {bossStunTurns > 0 ? "⚡ STUNNED" : ""}</span>
                      <span>{bossHp}/{activeBoss.maxHp}</span>
                    </div>
                    <div className="h-3 rounded-full bg-black/70 overflow-hidden border border-white/15">
                      <div
                        className="h-full bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-400 transition-all"
                        style={{ width: `${Math.round((bossHp / activeBoss.maxHp) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Player HP & Energy */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Astronaut HP</span>
                        <span>{playerFightHp}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/70 overflow-hidden">
                        <div className="h-full bg-emerald-400 transition-all" style={{ width: `${playerFightHp}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Suit Energy {shieldActive ? "🛡️" : ""}</span>
                        <span>{playerFightEnergy}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/70 overflow-hidden">
                        <div className="h-full bg-sky-400 transition-all" style={{ width: `${playerFightEnergy}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white/90">
                    {bossLog}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => runBossAction("blaster")} className="px-3.5 py-2 rounded-xl bg-sky-600/80 hover:bg-sky-500 text-xs font-bold cursor-pointer">🔫 Blaster</button>
                    <button type="button" onClick={() => runBossAction("plasma")} className="px-3.5 py-2 rounded-xl bg-orange-600/80 hover:bg-orange-500 text-xs font-bold cursor-pointer">💥 Plasma</button>
                    <button type="button" onClick={() => runBossAction("stun")} className="px-3.5 py-2 rounded-xl bg-amber-500/80 hover:bg-amber-400 text-black text-xs font-bold cursor-pointer">⚡ Stun</button>
                    <button type="button" onClick={() => runBossAction("emp")} className="px-3.5 py-2 rounded-xl bg-fuchsia-600/80 hover:bg-fuchsia-500 text-xs font-bold cursor-pointer">🌐 EMP</button>
                    <button type="button" onClick={() => runBossAction("shield")} className="px-3.5 py-2 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 text-xs font-bold flex items-center gap-1 cursor-pointer"><Shield className="w-3.5 h-3.5" /> Shield</button>
                    <button type="button" onClick={() => runBossAction("dodge")} className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1 cursor-pointer"><Zap className="w-3.5 h-3.5" /> Dodge +E</button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {HUNT_ENEMY_FAMILIES.map((enemy) => {
                  const defeated = progress.defeatedBossIds.includes(enemy.id);
                  return (
                    <div key={enemy.id} className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden flex flex-col">
                      {enemy.conceptImage && (
                        <img
                          src={getAssetPath(enemy.conceptImage)}
                          alt={enemy.name}
                          className="w-full h-36 object-cover"
                        />
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                            <span style={{ color: enemy.accentColor }}>{enemy.archetype}</span>
                            <span className="text-white/55">{enemy.difficulty}</span>
                          </div>
                          <h4 className="font-bold text-base mt-0.5">{enemy.name}</h4>
                          <p className="text-xs text-white/65 mt-1">{enemy.role}</p>
                          <p className="text-[11px] text-amber-200 mt-1">Weak point: {enemy.weakPoint}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startBossFight(enemy)}
                            className="flex-1 py-2 rounded-full bg-gradient-to-r from-[#d946ef] to-[#3b82f6] text-xs font-bold cursor-pointer"
                          >
                            {defeated ? "Rematch ⚔️" : "Engage ⚔️"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onSetWaypoint(enemy.homePos, enemy.name);
                              onClose();
                            }}
                            className="px-3 py-2 rounded-full bg-white/10 text-xs font-semibold cursor-pointer"
                          >
                            Map
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: MINING & RARE CROPS */}
          {tab === "mining" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <img src={getAssetPath("/images/hunt/lunar-greenhouse-dome.jpg")} alt="Lunar Greenhouse Dome" className="w-full h-40 object-cover rounded-2xl border border-white/10" />
                <img src={getAssetPath("/images/hunt/mega-greenhouse-colony.jpg")} alt="Mega Greenhouse Colony" className="w-full h-40 object-cover rounded-2xl border border-white/10" />
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300 mb-3">⛏️ Crystal &amp; Ore Mining Deposits (Laser Lv.{laserLvl})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {HUNT_MINING_NODES.map((node) => {
                    const pct = mineProgress[node.id] ?? 0;
                    const item = itemMap.get(node.itemId);
                    return (
                      <div key={node.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{item?.icon} {node.label}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${RARITY_STYLES[node.rarity]}`}>
                            {node.rarity}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-black/70 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-sky-400 to-fuchsia-500 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMineNode(node.id, node.itemId, node.hardness, node.yieldQty)}
                          className="w-full py-1.5 rounded-full bg-sky-500/25 border border-sky-400/50 text-xs font-bold text-sky-100 cursor-pointer hover:bg-sky-500/40"
                        >
                          Mine Vein ({pct}%)
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300 mb-3">🌱 Greenhouse &amp; Rare Crop Harvesting</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {HUNT_ITEMS.filter((i) => i.category === "vegetables" || i.category === "fruits").map((crop) => (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => handleHarvestCrop(crop.id)}
                      className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-emerald-500/15 hover:border-emerald-400/40 transition text-left cursor-pointer"
                    >
                      <div className="text-xl mb-1">{crop.icon}</div>
                      <div className="text-xs font-bold leading-tight">{crop.name}</div>
                      <div className="text-[10px] text-emerald-300 mt-1">Have: {inventory[crop.id] ?? 0}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: STEALTH VAULT HEIST */}
          {tab === "stealth" && (
            <div className="max-w-xl mx-auto rounded-2xl border border-amber-400/35 bg-white/5 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">Ancient Moon Temple Vault</div>
                  <h3 className="text-xl font-extrabold uppercase italic">Stealth Bypass Terminal</h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200">
                  Detection {detection}%
                </span>
              </div>

              <div className="h-2 rounded-full bg-black/70 overflow-hidden">
                <div
                  className={`h-full transition-all ${detection > 65 ? "bg-rose-500" : "bg-amber-400"}`}
                  style={{ width: `${detection}%` }}
                />
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs flex items-center justify-between">
                <span className="text-white/75">{puzzle.hint} • Code Preview: <b className="text-amber-300">{puzzle.code.join(" - ")}</b></span>
                <button
                  type="button"
                  onClick={() => {
                    setVaultSeed((s) => s + 13);
                    setEnteredCode([]);
                    setVaultUnlocked(false);
                    setDetection(15);
                  }}
                  className="text-[11px] underline text-sky-300 cursor-pointer"
                >
                  New Vault
                </button>
              </div>

              <div className="flex justify-center gap-3 py-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="w-12 h-12 rounded-xl border border-white/20 bg-black/60 flex items-center justify-center text-xl font-extrabold text-amber-300">
                    {enteredCode[idx] ?? "•"}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleVaultDigit(d)}
                    className="py-3 rounded-xl bg-white/10 hover:bg-purple-500/40 font-bold text-base cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
              </div>

              {vaultUnlocked && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs text-emerald-100 font-bold text-center">
                  ✅ Vault Unlocked! Claimed Ancient Spice Jar, Gold Ore &amp; Ancient Gold Relic!
                </div>
              )}
            </div>
          )}

          {/* TAB 6: CATEGORIZED INVENTORY, EQUIPMENT & BOT VIPE */}
          {tab === "inventory" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_LABELS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setInvCategory(c.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        invCategory === c.id ? "bg-purple-600 text-white" : "bg-white/5 text-white/65 border border-white/10"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <input
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                  placeholder="Search item..."
                  className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredInventory.map((item) => {
                  const qty = inventory[item.id] ?? 0;
                  return (
                    <div key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{item.icon}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase ${RARITY_STYLES[item.rarity]}`}>
                          {item.rarity}
                        </span>
                      </div>
                      <div className="text-xs font-bold">{item.name}</div>
                      <div className="text-[10px] text-white/55">{item.sourceZone}</div>
                      <div className="text-xs font-bold text-emerald-300">Qty: {qty}</div>
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">🛠️ Astronaut Equipment Upgrades</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {HUNT_EQUIPMENT.map((eq) => {
                    const lvl = progress.equipmentLevels[eq.id] ?? 0;
                    const cost = eq.baseCost + lvl * 45;
                    const maxed = lvl >= eq.maxLevel;
                    return (
                      <div key={eq.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold">{eq.emoji} {eq.name} <span className="text-sky-300">Lv.{lvl}</span></div>
                          <div className="text-[10px] text-white/60">{eq.benefitPerLevel}</div>
                        </div>
                        <button
                          type="button"
                          disabled={maxed}
                          onClick={() => {
                            if (maxed) return;
                            if (!onSpendCoins(cost)) {
                              playSfx("error");
                              return;
                            }
                            onUpdateProgress((prev) => ({
                              ...prev,
                              equipmentLevels: { ...prev.equipmentLevels, [eq.id]: lvl + 1 },
                            }));
                            playSfx("success");
                          }}
                          className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] font-bold text-amber-200 cursor-pointer disabled:opacity-40"
                        >
                          {maxed ? "MAX" : `🪙 ${cost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300 mb-3">🤖 Bot Vipe Companion Modules</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {BOT_VIPE_MODULES.map((m) => {
                    const owned = progress.unlockedBotModules.includes(m.id);
                    return (
                      <div key={m.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold">{m.emoji} {m.name}</div>
                          <div className="text-[10px] text-white/60">{m.benefit}</div>
                        </div>
                        <button
                          type="button"
                          disabled={owned}
                          onClick={() => {
                            if (owned || !onSpendCoins(m.cost)) return;
                            onUpdateProgress((prev) => ({
                              ...prev,
                              unlockedBotModules: [...prev.unlockedBotModules, m.id],
                            }));
                            playSfx("success");
                          }}
                          className="px-3 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[11px] font-bold text-cyan-200 cursor-pointer disabled:opacity-50"
                        >
                          {owned ? "INSTALLED" : `🪙 ${m.cost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: LIVE TREASURE SCANNER & WORLD EVENTS */}
          {tab === "scanner" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-bold text-cyan-200">
                  📡 Treasure Scanner Active • Range: {scanRange}m
                </div>
                <span className="text-xs text-white/70">Click any target to set your 3D waypoint</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {scannerTargets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSetWaypoint(t.pos, t.label);
                      onClose();
                    }}
                    className="p-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-bold" style={{ color: t.color }}>{t.label}</div>
                      <div className="text-[10px] text-white/55">{t.kind}</div>
                    </div>
                    <span className="text-xs font-bold text-white/85">{t.dist}m</span>
                  </button>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-fuchsia-300 mb-2">
                  🌠 Dynamic World Events ({HUNT_WORLD_EVENTS.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HUNT_WORLD_EVENTS.map((ev) => (
                    <div key={ev.id} className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{ev.emoji} {ev.title}</div>
                        <div className="text-[10px] text-white/60">{ev.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAddItems({ [ev.rewardItemId]: 1 });
                          onUpdateProgress((prev) => ({
                            ...prev,
                            completedObjectives: { ...prev.completedObjectives, obj_ch5_event: true },
                          }));
                          onReward(ev.rewardXp, ev.rewardCoins, `${ev.emoji} ${ev.title} cleared!`);
                          playSfx("success");
                        }}
                        className="px-3 py-1 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/50 text-[10px] font-bold text-fuchsia-100 whitespace-nowrap cursor-pointer"
                      >
                        Respond
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: SKETCHFAB ASSET ACQUISITION & ATTRIBUTION REPORT */}
          {tab === "assets" && (
            <div className="space-y-3">
              <p className="text-xs text-white/70">
                Verified local GLB inventory + honest CC0/CC BY acquisition notes. No unverified or NC assets are bundled.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SKETCHFAB_ASSET_AUDIT.map((row) => (
                  <div key={row.category} className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#38bdf8]">{row.category}</span>
                      <span className="text-emerald-300 text-[10px]">{row.license}</span>
                    </div>
                    <div className="text-xs font-semibold text-white">{row.asset}</div>
                    <div className="text-[11px] text-white/60">{row.status} — {row.notes}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
