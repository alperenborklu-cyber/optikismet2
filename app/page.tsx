import ScrollCanvas from "@/components/ScrollCanvas";
import { Compass, ShoppingBag, Radio, Shield } from "lucide-react";

export const metadata = {
  title: "SPECTRA // Premium Avant-Garde Optik",
  description: "SPECTRA titanyum güneş gözlüklerinin tasarımını ve üstün mikro-mühendisliğini keşfedin.",
};

export default function Home() {
  return (
    <main className="relative bg-background min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-12 py-6 mix-blend-difference pointer-events-auto">
        <a href="#" className="text-white font-bold tracking-[0.3em] text-lg font-mono">
          SPECTRA
        </a>
        
        <nav className="hidden md:flex gap-8 text-xs uppercase tracking-[0.25em] text-white/60">
          <a href="#" className="hover:text-white transition-colors duration-300">Özel Seri</a>
          <a href="#" className="hover:text-white transition-colors duration-300">Mühendislik</a>
          <a href="#" className="hover:text-white transition-colors duration-300">Camlar</a>
        </nav>

        <button className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 rounded-full text-xs uppercase tracking-[0.2em] font-medium transition-all duration-300">
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Rezervasyon</span>
        </button>
      </header>

      {/* Hero Canvas Scrollytelling Section */}
      <section className="relative w-full">
        <ScrollCanvas />
      </section>

      {/* High-end Specifications & Features Grid */}
      <section className="relative z-30 bg-[#000000] px-6 md:px-24 py-32 border-t border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          <div className="space-y-4">
            <Radio className="w-6 h-6 text-white/50" />
            <h3 className="text-white text-xl font-semibold tracking-tight">Adaptif Polarizasyon</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              Ultra hassas filtre katmanları zararlı yansımaları engellerken, değişken ışık koşullarında üstün kontrast dengesi sunar.
            </p>
          </div>
          <div className="space-y-4">
            <Compass className="w-6 h-6 text-white/50" />
            <h3 className="text-white text-xl font-semibold tracking-tight">Havacılık Sınıfı Titanyum</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              Premium grade 5 titanyumun seçici lazer sinterleme (SLS) teknolojisiyle işlenmesiyle üretildi. Sadece 18 gram ağırlığında lüks hafiflik.
            </p>
          </div>
          <div className="space-y-4">
            <Shield className="w-6 h-6 text-white/50" />
            <h3 className="text-white text-xl font-semibold tracking-tight">Çizilmeye Dayanıklı Kalkan</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              Hidrofobik kaplama leke ve nem birikimini önler, çift taraflı yansıma önleyici (anti-refle) işlem ile tamamlanır.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-30 bg-[#000000] py-12 px-6 md:px-24 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-white/40 text-xs tracking-widest uppercase font-mono">
          © {new Date().getFullYear()} SPECTRA OPTICS. TÜM HAKLARI SAKLIDIR.
        </p>
        <div className="flex gap-6 text-xs uppercase tracking-widest text-white/40 font-mono">
          <a href="#" className="hover:text-white transition-colors">Gizlilik</a>
          <a href="#" className="hover:text-white transition-colors">Şartlar</a>
          <a href="#" className="hover:text-white transition-colors">Özellikler</a>
        </div>
      </footer>
    </main>
  );
}
