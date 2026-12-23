"use client";

import React from "react";
import { CharacterBillboard } from "./CharacterBillboard";

export function PaatiNpc({ position }: { position: [number, number, number] }) {
  return (
    <CharacterBillboard
      image="/images/crew/paati.png"
      label="PAATI • HEAD CHEF"
      borderColor="#F59E0B"
      textColor="#FCD052"
      position={position}
      height={2.4}
      width={1.2}
    />
  );
}
