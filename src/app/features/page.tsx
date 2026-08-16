import { AskAiSection } from "@/components/AskAiSection";
import { BuildSection } from "@/components/BuildSection";
import { CollaborateSection } from "@/components/CollaborateSection";
import { CtaSection } from "@/components/CtaSection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { PersonalizeSection } from "@/components/PersonalizeSection";
import { RefineSection } from "@/components/RefineSection";
import { SpeakSection } from "@/components/SpeakSection";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-lumen text-vast">
      <Navbar />
      <main>
        <Hero />
        <SpeakSection />
        <RefineSection />
        <PersonalizeSection />
        <CollaborateSection />
        <BuildSection />
        <CtaSection />
        <AskAiSection />
      </main>
      <Footer />
    </div>
  );
}
