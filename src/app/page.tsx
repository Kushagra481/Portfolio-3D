import { TopBar } from '@/components/TopBar';
import { Sections } from '@/components/Sections';
import { StageLoader } from '@/components/StageLoader';
import { SmoothScroll } from '@/components/SmoothScroll';

export default function Home() {
  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <StageLoader />
      <TopBar />
      <main id="content">
        <Sections />
      </main>
      <SmoothScroll />
    </>
  );
}
