import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/sections/hero";
import { StatsSection } from "@/sections/stats";
import { HowItWorksSection } from "@/sections/how-it-works";
import { FeaturesSection } from "@/sections/features";
import { TeamsSection } from "@/sections/teams";
import { PricingSection } from "@/sections/pricing";
import { FAQSection } from "@/sections/faq";
import { FinalCTASection } from "@/sections/final-cta";
import { FooterSection } from "@/components/footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <HeroSection />
      <StatsSection />
      <HowItWorksSection />
      <FeaturesSection />
      <TeamsSection />
      <PricingSection />
      <FAQSection />
      <FinalCTASection />
      <FooterSection />
    </main>
  );
}
