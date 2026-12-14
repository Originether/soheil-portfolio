"use client";

import { useEffect, useMemo, type Ref } from "react";
import type { ThreeElements } from "@react-three/fiber";
import type { Group } from "three";
import type { PlayingCard } from "@/data/cards";
import { getCardGeometry } from "./cardGeometry";
import { useCardTexture } from "./cardTextures";

export type CardQuality = "small" | "hd";

type Props = Omit<ThreeElements["group"], "ref" | "children"> & {
  card: PlayingCard;
  /** `small` (~512 px) pour les cartes petites ou nombreuses, `hd` (~1024 px) en grand. */
  quality?: CardQuality;
  /** Montre le dos (rotation de 180° autour de Y). Le parent peut aussi orienter librement la carte. */
  flipped?: boolean;
  /** Hauteur de la carte en unités monde (largeur = hauteur × CARD_ASPECT). */
  height?: number;
  /** Appelé une fois la face chargée (avant, la face affiche le dos). */
  onFrontReady?: () => void;
  ref?: Ref<Group>;
};

/**
 * Carte à jouer recto-verso : deux plans dos à dos (face vers +Z, dos vers −Z),
 * coins arrondis par la géométrie, matériaux non éclairés (couleurs fidèles aux images).
 * Tant que la face n'est pas chargée, elle affiche le dos « Background ».
 */
export function PlayingCard3D({ card, quality = "small", flipped = false, height = 1, onFrontReady, ref, ...group }: Props) {
  const geometry = useMemo(() => getCardGeometry(), []);
  const front = useCardTexture(quality === "hd" ? card.front : card.frontSmall);
  const back = useCardTexture(quality === "hd" ? card.back : card.backSmall);

  useEffect(() => {
    if (front) onFrontReady?.();
  }, [front, onFrontReady]);

  const faceMap = front ?? back;
  return (
    <group ref={ref} {...group}>
      <group scale={height} rotation-y={flipped ? Math.PI : 0}>
        <mesh geometry={geometry} visible={!!faceMap}>
          <meshBasicMaterial map={faceMap} alphaTest={0.5} toneMapped={false} />
        </mesh>
        <mesh geometry={geometry} rotation-y={Math.PI} visible={!!back}>
          <meshBasicMaterial map={back} alphaTest={0.5} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
