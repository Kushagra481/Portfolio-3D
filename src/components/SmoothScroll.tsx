'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { chapterFromScroll, scrollState } from '@/lib/progress';

/** Smooth (never hijacked) scrolling, plus the continuous stop value the 3D stage reads every frame. */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let tops: number[] = [];
    const measure = () => {
      tops = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'))
        .sort((a, b) => Number(a.dataset.stop) - Number(b.dataset.stop))
        .map((el) => el.getBoundingClientRect().top + window.scrollY);
      update();
    };
    const update = () => { scrollState.chapter = chapterFromScroll(window.scrollY, tops); };

    const onPointer = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ autoRaf: false, anchors: true });
      lenis.on('scroll', () => { ScrollTrigger.update(); update(); });
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('pointermove', onPointer);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
