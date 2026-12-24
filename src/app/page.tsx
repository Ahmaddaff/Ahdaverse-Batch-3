import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Minigame } from "@/components/sections/minigame";
import { Achievements } from "@/components/sections/achievements";
import { About } from "@/components/sections/about";
import { Skills } from "@/components/sections/skills";
import { Experience } from "@/components/sections/experience";
import { Projects } from "@/components/sections/projects";
import { GatedCertificates } from "@/components/sections/gated-sections";
import { PageTurn } from "@/components/sections/page-turn";
import { Preloader } from "@/components/effects/preloader";
import { BackToTop } from "@/components/effects/back-to-top";
import { RouteTransition } from "@/components/effects/route-transition";
import { UnlockProvider } from "@/components/providers/unlock-provider";
import { SfxProvider } from "@/components/providers/sfx-provider";
import { XpProvider } from "@/components/providers/xp-provider";
import { MiniTerminal } from "@/components/gamification/mini-terminal";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function Home() {
  return (
    <UnlockProvider>
      <SfxProvider>
        <XpProvider>
          {/* the page shell owns the base colour so no section can ever expose the
              browser's white canvas through a gap, a repaint or a scroll jump */}
          <main className="relative min-h-screen overflow-x-hidden bg-arcade-bg">
            <Preloader />
            <Navbar />
            <Hero />
            {/* profile is open to everyone */}
            <Achievements />
            <About />
            <Skills />
            <Experience />
            {/* big AHDAVERSE wordmark transition into the work half */}
            <PageTurn id="page-turn" heightClass="h-[280vh]" />
            <Projects />
            {/* play to open the Certificates & SK page */}
            <Minigame />
            {/* second wordmark transition into the final stretch */}
            <PageTurn id="page-turn-2" heightClass="h-[200vh]" />
            <GatedCertificates />
            <Contact />
            <Footer />
            <BackToTop />
            <RouteTransition />
            {/* floating mini-terminal — summonable anywhere on the page */}
            <MiniTerminal />
          </main>
        </XpProvider>
      </SfxProvider>
    </UnlockProvider>
  );
}
