import { Header, Footer } from '@/components/Chrome';
import Hero from '@/components/Hero';
import { Works, Skills, About, Contact } from '@/components/Sections';
import Motion from '@/components/Motion';
import Certificates from '@/components/Certificates';
import OpenSource from '@/components/OpenSource';

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Works />
        <Skills />
        <OpenSource />
        <Certificates />
        <About />
        <Contact />
      </main>
      <Footer />
      <div className="page-leaves" aria-hidden="true" />
      <Motion />
    </>
  );
}
