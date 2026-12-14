"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useCan3D } from "@/hooks/useCan3D";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useDeferredMount } from "@/hooks/useDeferredMount";
import { Hero } from "./Hero";
import { ProjectsScroller } from "./ProjectsScroller";
import { ContactBlock } from "./ContactBlock";
import { resetHomeStore } from "./homeStore";

const HomeScene = dynamic(() => import("@/components/three/HomeScene"), { ssr: false });

/** Orchestration de l'accueil : sections + canvas 3D partagé (chargé à la demande). */
export function HomeExperience() {
  const can3D = useCan3D();
  const lite = !useMediaQuery("(min-width: 768px)", true);
  const mount3D = useDeferredMount(can3D);
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => () => resetHomeStore(), []);

  const showFallback = !(mount3D && sceneReady);
  return (
    <>
      {mount3D && <HomeScene lite={lite} onReady={() => setSceneReady(true)} />}
      <Hero show3DFallback={showFallback} />
      <ProjectsScroller showFallback={showFallback} />
      <ContactBlock />
    </>
  );
}
