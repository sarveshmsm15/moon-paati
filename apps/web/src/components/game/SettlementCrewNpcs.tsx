"use client";

import React from "react";
import { CharacterBillboard } from "./CharacterBillboard";

export function SettlementCrewNpcs() {
  return (
    <group>
      {/* Sous-Chef Mani in Paati's Kitchen */}
      <CharacterBillboard
        image="/images/crew/mani.png"
        label="MANI • CHEF"
        borderColor="#F59E0B"
        textColor="#FCD052"
        position={[-2.5, 0, -6.2]}
        height={2.35}
        width={1.08}
      />

      {/* Botanist Kavya in Lunar Greenhouse */}
      <CharacterBillboard
        image="/images/crew/kavya.png"
        label="KAVYA • BOTANIST"
        borderColor="#1DE29B"
        textColor="#1DE29B"
        position={[15.5, 0, -2.8]}
        height={2.35}
        width={0.98}
      />

      {/* Commander Vikram at Supply Station */}
      <CharacterBillboard
        image="/images/crew/vikram.png"
        label="COMMANDER VIKRAM"
        borderColor="#38BDF8"
        textColor="#38BDF8"
        position={[-15.2, 0, -2.4]}
        height={2.5}
        width={1.08}
      />

      {/* Dr. Meera at Research Deck */}
      <CharacterBillboard
        image="/images/crew/meera.png"
        label="DR. MEERA"
        borderColor="#FFFFFF"
        textColor="#FFFFFF"
        position={[-20.4, 0, -2.0]}
        height={2.4}
        width={0.98}
      />
    </group>
  );
}
