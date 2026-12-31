"use client";
import { useEffect, useRef } from "react";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import { useUi } from "@/contexts/UiContext";
import { startPageMotion } from "@/lib/pageMotion";

export default function Home() {
  const { paused } = useUi();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (main.current) return startPageMotion(main.current, paused);
  }, [paused]);

  return (
    <main id="porto" ref={main}>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
