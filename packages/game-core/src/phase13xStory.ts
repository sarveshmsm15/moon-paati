/**
 * PHASE 13X — STORY CANON GATES, LOSH RELATIONSHIP ARC,
 * 500-COMPONENT ACCOUNTING INVARIANT & LAUNCH READINESS ENFORCEMENT
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, /campaign, and Vitest.
 */

import {
  SPACECRAFT_ASSEMBLY_STAGES,
  TOTAL_REQUIRED_COMPONENTS,
  sumCounts,
  type PersistedExpeditionState,
} from "./phase13n";

export type LoshRelationshipStage =
  | "unmet"
  | "first_meeting"
  | "classmate"
  | "trusted_friend"
  | "close_companion"
  | "soulmate_arc";

export function getLoshRelationshipStage(
  trust: number,
  loshFirstMeetingCompleted: boolean
): LoshRelationshipStage {
  if (!loshFirstMeetingCompleted) return "unmet";
  if (trust < 25) return "first_meeting";
  if (trust < 45) return "classmate";
  if (trust < 65) return "trusted_friend";
  if (trust < 85) return "close_companion";
  return "soulmate_arc";
}

export const LOSH_STAGE_LABELS: Record<LoshRelationshipStage, string> = {
  unmet: "Meet LOSH at City School",
  first_meeting: "First Meeting • City School",
  classmate: "Classmates & Study Partners",
  trusted_friend: "Trusted Friend",
  close_companion: "Close Companion",
  soulmate_arc: "Unbreakable Bond",
};

export interface ExpeditionInvariantCheck {
  valid: boolean;
  carried: number;
  deposited: number;
  consumed: number;
  collected: number;
  remaining: number;
  error?: string;
}

export function assertExpeditionInvariant(
  state: PersistedExpeditionState
): ExpeditionInvariantCheck {
  const carried = sumCounts(state.carried);
  const deposited = sumCounts(state.deposited);
  const consumed = sumCounts(state.consumed);
  const collected = carried + deposited + consumed;
  const remaining = Math.max(0, TOTAL_REQUIRED_COMPONENTS - collected);

  const hasNegative =
    Object.values(state.carried).some((v) => (v ?? 0) < 0) ||
    Object.values(state.deposited).some((v) => (v ?? 0) < 0) ||
    Object.values(state.consumed).some((v) => (v ?? 0) < 0);
  if (hasNegative) {
    return { valid: false, carried, deposited, consumed, collected, remaining, error: "Negative component quantity detected." };
  }
  if (collected > TOTAL_REQUIRED_COMPONENTS) {
    return { valid: false, carried, deposited, consumed, collected, remaining, error: `Collected ${collected} exceeds manifest limit ${TOTAL_REQUIRED_COMPONENTS}.` };
  }
  const uniqueSites = new Set(state.collectedSiteIds);
  if (uniqueSites.size !== state.collectedSiteIds.length) {
    return { valid: false, carried, deposited, consumed, collected, remaining, error: "Duplicate collected site IDs detected." };
  }
  return { valid: true, carried, deposited, consumed, collected, remaining };
}

export function canStartLaunch(state: PersistedExpeditionState): { ok: boolean; reason?: string } {
  const inv = assertExpeditionInvariant(state);
  if (!inv.valid) {
    return { ok: false, reason: inv.error ?? "Invalid expedition inventory state." };
  }
  if (inv.remaining > 0) {
    return { ok: false, reason: `Collect ${inv.remaining} more components across India (${inv.collected}/500).` };
  }
  if (inv.carried > 0) {
    return { ok: false, reason: `Hand over ${inv.carried} carried components to Dr. Mitu at Wildarion HQ.` };
  }
  if (
    !state.spacecraftCompleted ||
    state.completedAssemblyStages.length < SPACECRAFT_ASSEMBLY_STAGES.length
  ) {
    return {
      ok: false,
      reason: `Complete all 7 assembly stages at Wildarion HQ (${state.completedAssemblyStages.length}/7).`,
    };
  }
  if (inv.consumed !== TOTAL_REQUIRED_COMPONENTS) {
    return {
      ok: false,
      reason: `Expected all ${TOTAL_REQUIRED_COMPONENTS} components consumed in assembly (got ${inv.consumed}).`,
    };
  }
  return { ok: true };
}

export type CampaignStageId =
  | "opening"
  | "city_school_losh"
  | "expedition_500"
  | "hq_handover"
  | "spacecraft_assembly"
  | "launch_ready";

export function getCampaignStageStatus(
  state: PersistedExpeditionState,
  loshMet: boolean,
  certEarned: boolean
): { stage: CampaignStageId; label: string; nextAction: string } {
  if (!loshMet) {
    return {
      stage: "city_school_losh",
      label: "Visit City School",
      nextAction: "Follow Anna Salai to Chennai City School to meet LOSH.",
    };
  }
  const inv = assertExpeditionInvariant(state);
  if (inv.remaining > 0) {
    return {
      stage: "expedition_500",
      label: `Expedition (${inv.collected}/500)`,
      nextAction: `Recover ${inv.remaining} more spacecraft components across the 36 regions.`,
    };
  }
  if (inv.carried > 0) {
    return {
      stage: "hq_handover",
      label: "HQ Handover Ready",
      nextAction: `Return to Wildarion HQ and hand over ${inv.carried} components to Dr. Mitu.`,
    };
  }
  if (!state.spacecraftCompleted || state.completedAssemblyStages.length < 7) {
    return {
      stage: "spacecraft_assembly",
      label: `Assembly (${state.completedAssemblyStages.length}/7)`,
      nextAction: "Complete the remaining spacecraft assembly stages with Dr. Mitu and Gautham.",
    };
  }
  return {
    stage: certEarned ? "launch_ready" : "spacecraft_assembly",
    label: "Cleared for Launch",
    nextAction: "Proceed to Wildarion Launch Complex (/campaign)!",
  };
}
