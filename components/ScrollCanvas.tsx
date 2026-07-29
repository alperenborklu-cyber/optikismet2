"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, MotionValue } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FRAME_COUNT = 66;

// Helper to format frame numbers: 0001-0066_00000.jpg to 0001-0066_00065.jpg
const getFramePath = (index: number) => {
  const padded = String(index).padStart(5, "0");
  return `/sequence/0001-0066_${padded}.jpg`;
};

interface BeatProps {
  title: string;
  subtitle: string;
  align: "center" | "left" | "right";
  scrollProgress: MotionValue<number>;
  range: [number, number];
  badge?: string;
}

const ScrollBeat = ({ title, subtitle, align, scrollProgress, range, badge }: BeatProps) => {
  const [start, end] = range;
  const buffer = (end - start) * 0.1;

  // Fade in over first 10% of range, fade out over last 10%
  const opacity = useTransform(
    scrollProgress,
    [start, start + buffer, end - buffer, end],
    [0, 1, 1, 0]
  );

  const y = useTransform(
    scrollProgress,
    [start, start + buffer, end - buffer, end],
    [30, 0, 0, -30]
  );

  const scale = useTransform(
    scrollProgress,
    [start, start + buffer, end - buffer, end],
    [0.95, 1, 1, 0.95]
  );

  const alignmentClass =
    align === "left"
      ? "text-left left-10 md:left-24 max-w-lg justify-start"
      : align === "right"
      ? "text-right right-10 md:right-24 max-w-lg ml-auto justify-end"
      : "text-center left-1/2 -translate-x-1/2 max-w-2xl justify-center";

  return (
    <motion.div
      style={{ opacity, y, scale }}
      className={`fixed top-1/2 -translate-y-1/2 z-20 flex flex-col pointer-events-none p-4 ${alignmentClass}`}
    >
      {badge && (
        <span className="text-xs uppercase tracking-[0.3em] text-white/40 mb-3 block font-mono">
          // {badge}
        </span>
      )}
      <h2 className="text-4xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter text-white leading-none mb-6">
        {title}
      </h2>
      <p className="text-lg md:text-xl text-white/60 font-light tracking-wide max-w-md">
        {subtitle}
      </p>
    </motion.div>
  );
};

export default function ScrollCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const lastRenderedFrameIndex = useRef<number>(-1);
  
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Spring configuration for buttery smooth 60fps tracking
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Preload and programmatically decode all 65 images in parallel
  // This forces GPU rendering cache allocation to prevent micro-stutters during initial scrolling.
  useEffect(() => {
    let loadedCount = 0;
    const images: HTMLImageElement[] = [];

    const handleImageLoad = () => {
      loadedCount++;
      setLoadProgress(Math.round((loadedCount / FRAME_COUNT) * 100));
      if (loadedCount === FRAME_COUNT) {
        setLoading(false);
      }
    };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      
      // Native decoding promise
      img.decode()
        .then(handleImageLoad)
        .catch(() => {
          // Robust fallback
          img.onload = handleImageLoad;
          img.onerror = handleImageLoad;
        });

      images.push(img);
    }
    imagesRef.current = images;
  }, []);

  // Handle rendering frames to canvas on scroll progress changes
  useEffect(() => {
    if (loading) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderFrame = (frameIndex: number, force = false) => {
      if (!force && lastRenderedFrameIndex.current === frameIndex) return;
      lastRenderedFrameIndex.current = frameIndex;

      const img = imagesRef.current[frameIndex];
      if (!img) return;

      // Draw background directly without clearRect to make rendering faster
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Apply motion blur to the first 20 frames to hide layout step gaps and blend seamlessly
      if (frameIndex < 20) {
        const blurAmount = ((20 - frameIndex) * 0.045).toFixed(2);
        ctx.filter = `blur(${blurAmount}px)`;
      } else {
        ctx.filter = "none";
      }

      // Scaling logic: "contain"
      const imgWidth = img.naturalWidth || img.width;
      const imgHeight = img.naturalHeight || img.height;
      const scale = Math.min(canvas.width / imgWidth, canvas.height / imgHeight) * 0.85;

      const x = (canvas.width - imgWidth * scale) / 2;
      const y = (canvas.height - imgHeight * scale) / 2;

      ctx.drawImage(img, x, y, imgWidth * scale, imgHeight * scale);
      
      // Reset filter
      ctx.filter = "none";
    };

    // Initial render
    const initialIndex = Math.min(
      FRAME_COUNT - 1,
      Math.floor(smoothProgress.get() * FRAME_COUNT)
    );
    renderFrame(initialIndex);

    // Render directly on requestAnimationFrame for native high-refresh rate support
    let animId: number;
    const tick = () => {
      animId = requestAnimationFrame(tick);
      const currentIndex = Math.min(
        FRAME_COUNT - 1,
        Math.floor(smoothProgress.get() * FRAME_COUNT)
      );
      renderFrame(currentIndex);
    };

    animId = requestAnimationFrame(tick);

    // Resize canvas responsively
    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      const dpr = 1; 
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.scale(dpr, dpr);
      
      // Force redraw on resize
      const currentIndex = Math.min(
        FRAME_COUNT - 1,
        Math.floor(smoothProgress.get() * FRAME_COUNT)
      );
      renderFrame(currentIndex, true);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [loading, smoothProgress]);

  // Fade out explore indicator
  const exploreOpacity = useTransform(smoothProgress, [0, 0.08], [1, 0]);

  return (
    <div ref={containerRef} className="relative w-full h-[400vh] bg-background">
      {/* Preloader */}
      {loading && (
        <div className="fixed inset-0 bg-[#000000] z-50 flex flex-col items-center justify-center">
          <div className="space-y-6 text-center max-w-sm px-6">
            <div className="w-16 h-16 border-2 border-white/10 border-t-white rounded-full animate-spin mx-auto" />
            <div className="space-y-2">
              <h3 className="text-white/90 text-sm tracking-[0.2em] uppercase font-mono">
                Deneyim Yükleniyor
              </h3>
              <div className="h-1 w-48 bg-white/10 rounded-full overflow-hidden mx-auto">
                <motion.div
                  className="h-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${loadProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <p className="text-white/40 text-xs font-mono">%{loadProgress}</p>
            </div>
          </div>
        </div>
      )}

      {/* DOM-pinned off-screen images to force browser GPU texture cache persistence (prevents lag on scroll-up) */}
      <div className="absolute w-[1px] h-[1px] opacity-[0.01] pointer-events-none overflow-hidden">
        {Array.from({ length: FRAME_COUNT }).map((_, i) => (
          <img key={i} src={getFramePath(i)} alt="" />
        ))}
      </div>

      {/* Canvas Wrapper */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        <canvas ref={canvasRef} className="block select-none pointer-events-none" />
      </div>

      {/* Scroll Beats (Overlay Text Elements) */}
      {!loading && (
        <>
          <ScrollBeat
            badge="SPECTRA 01"
            title="AVANT-GARDE VİZYON."
            subtitle="Havacılık ve uzay sınıfı titanyumdan üretilmiş, kusursuz hatlara sahip premium çerçeve. Modern optiği yeniden tanımlıyor."
            align="center"
            scrollProgress={smoothProgress}
            range={[0, 0.2]}
          />
          <ScrollBeat
            badge="MÜHENDİSLİK"
            title="SIFIR NOKTASI MENTEŞESİ."
            subtitle="Sürtünmesiz rotasyon. Şakaklarınıza mükemmel uyum sağlarken gerilimi dağıtacak şekilde tasarlandı."
            align="left"
            scrollProgress={smoothProgress}
            range={[0.25, 0.45]}
          />
          <ScrollBeat
            badge="CAM TEKNOLOJİSİ"
            title="NEO-KROMATİK DERİNLİK."
            subtitle="Yansıyan parıltıları süzen adaptif polarize katman. Obsidyen tonuyla %100 UVA/UVB koruması."
            align="right"
            scrollProgress={smoothProgress}
            range={[0.5, 0.7]}
          />
          <ScrollBeat
            badge="REZERVASYON"
            title="KENDİ SERİNİZİ AYIRIN."
            subtitle="Sadece 500 adetle sınırlı özel üretim. Kusursuz perspektif lüksüne sahip olun."
            align="center"
            scrollProgress={smoothProgress}
            range={[0.75, 0.95]}
          />
        </>
      )}

      {/* Scroll indicator */}
      {!loading && (
        <motion.div
          style={{ opacity: exploreOpacity }}
          className="fixed bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="text-xs uppercase tracking-[0.4em] text-white/50 font-mono">
            Keşfetmek için Kaydırın
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ChevronDown className="w-5 h-5 text-white/50" />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
