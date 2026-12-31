"use client";
import { useEffect, useRef } from "react";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import { startPageMotion } from "@/lib/pageMotion";

export default function Home() {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (main.current) return startPageMotion(main.current);
  }, []);

  return (
    <main id="porto" ref={main}>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
