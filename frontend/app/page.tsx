import { Navbar } from '@/components/sections/Navbar';
import { Hero } from '@/components/sections/Hero';
import { Capabilities } from '@/components/sections/Capabilities';
import { Demo } from '@/components/sections/Demo';
import { Grouping } from '@/components/sections/Grouping';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { UseCases } from '@/components/sections/UseCases';
import { Gallery } from '@/components/sections/Gallery';
import { Developers } from '@/components/sections/Developers';
import { Research } from '@/components/sections/Research';
import { Roadmap } from '@/components/sections/Roadmap';
import { CTA } from '@/components/sections/CTA';
import { Footer } from '@/components/sections/Footer';

export default function Page() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[200] rounded-12 bg-ink px-4 py-3 text-sm font-medium text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Capabilities />
        <Demo />
        <Grouping />
        <HowItWorks />
        <UseCases />
        <Gallery />
        <Developers />
        <Research />
        <Roadmap />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
