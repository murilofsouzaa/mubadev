import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export const ThemeCircleScroll: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const [viewport, setViewport] = useState(() => {
    if (typeof window !== 'undefined') {
      return { width: window.innerWidth, height: window.innerHeight };
    }
    return { width: 1440, height: 900 };
  });

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isMobile = viewport.width < 640;

  // Exact vector radius needed from circle origin (50% x, 22% y) to cover farthest viewport corner
  const maxRadius = Math.hypot(viewport.width * 0.5, viewport.height * 0.78) + 32;
  const metricsRef = useRef({ isMobile, maxRadius });
  metricsRef.current = { isMobile, maxRadius };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Render the expanding circle via clip-path so edges stay razor-sharp at every size
  // (avoids GPU bitmap upscaling artifacts caused by scaling a tiny element by 650x)
  const clipPath = useTransform(scrollYProgress, (progress) => {
    const { isMobile: mobile, maxRadius: maxR } = metricsRef.current;
    const start = mobile ? 0.03 : 0.05;
    const end = mobile ? 0.42 : 0.48;
    const tNorm = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const eased = Math.pow(tNorm, mobile ? 1.35 : 1.5);
    const radius = 7 + eased * (maxR - 7);
    return `circle(${radius.toFixed(1)}px at 50% 22%)`;
  });

  // Desktop values: text fades in once the circle fills the viewport
  const desktopOpacity = useTransform(scrollYProgress, [0.46, 0.65], [0, 1]);
  // Mobile values: smooth, progressive, natural momentum across 195vh
  const mobileOpacity = useTransform(scrollYProgress, [0.34, 0.58], [0, 1]);

  const contentOpacity = isMobile ? mobileOpacity : desktopOpacity;

  return (
    <div
      ref={containerRef}
      id="circulo-tema"
      className="relative w-full h-[195vh] sm:h-[260vh] bg-[#F5F2EB] select-none"
    >
      {/* Sticky full-screen viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#F5F2EB] flex items-center justify-center">

        {/* Razor-sharp expanding black circle centered at (50%, 22%) */}
        <motion.div
          style={{ clipPath }}
          className="absolute inset-0 bg-[#000000] pointer-events-none z-10"
        />

        {/* Somente o texto "Depois do trabalho." flutuando com pureza no centro da tela escura */}
        <motion.div
          style={{
            opacity: contentOpacity,
          }}
          className="relative z-20 max-w-4xl w-full text-center px-6 sm:px-12 text-white pointer-events-auto flex flex-col items-center justify-center will-change-opacity"
        >
          <h2 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.08]">
            {t.beyondWork.title}
            <span>.</span>
          </h2>
        </motion.div>

      </div>
    </div>
  );
};
