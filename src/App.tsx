import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Download,
  Wand2,
  BookOpen,
  ArrowRight,
  Twitter,
  Linkedin,
  Instagram,
  Menu,
  X,
  Plus,
  Play,
  Check,
  FileText,
  ChevronRight,
} from 'lucide-react';
import {
  VIDEO_SOURCES,
  GALLERY_PHOTOS,
  NAV_ITEMS,
  HERO_KPIS,
  TOPOGRAPHY_SECTORS,
  RESIDENCE_TYPOLOGIES,
  CIRCADIAN_SCHEDULE,
  ENERGY_BALANCE,
  MEMBERSHIP_TIERS,
  PROJECT_DOCUMENTS,
} from './data/longevityContent';

function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{ width: size * 1.4, height: size }}
      className="flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      <svg className="sr-only" width="0" height="0">
        <defs>
          <filter id="sky-rift-alpha" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      1.2 1.2 1.2 -0.35 0"
            />
          </filter>
        </defs>
      </svg>
      <img
        src={`${import.meta.env.BASE_URL}assets/aistudio/logo_850b0020.PNG`}
        alt="SKY RIFT Logo"
        referrerPolicy="no-referrer"
        style={{ filter: 'url(#sky-rift-alpha)' }}
        className="w-full h-full object-contain opacity-90 scale-125"
      />
    </div>
  );
}

export default function App() {
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<(typeof PROJECT_DOCUMENTS)[0] | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);
  const [activeTypology, setActiveTypology] = useState(RESIDENCE_TYPOLOGIES[0].id);

  // 4-second Opening Intro Block (Splash + Intro Film)
  const [introPhase, setIntroPhase] = useState<'splash' | 'film' | 'closing' | 'gone'>('splash');
  const [splashProgress, setSplashProgress] = useState(0);
  const [introRunId, setIntroRunId] = useState(0);
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const filmStartedRef = useRef(false);

  useEffect(() => {
    filmStartedRef.current = false;
    setIntroPhase('splash');
    setSplashProgress(0);

    const start = performance.now();
    const minSplashMs = 650;
    const maxSplashWaitMs = 1800;
    const filmVisibleMs = 3350; // ~0.65s splash + ~3.35s visible 2x film = 4.0s opening animation
    const fadeOutMs = 420;

    let toClosingTimer: number | undefined;
    let toGoneTimer: number | undefined;
    let backstopSplashTimer: number | undefined;

    const kickVideo = (resetTime = false) => {
      const vid = introVideoRef.current;
      if (!vid) return;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      if (resetTime && vid.currentTime > 0.08) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore seek errors before metadata
        }
      }
      vid.playbackRate = 1.75;
      vid.play().catch(() => {});
    };

    const enterFilmPhase = () => {
      if (filmStartedRef.current) return;
      filmStartedRef.current = true;
      setSplashProgress(1);
      setIntroPhase('film');
      kickVideo(true);

      toClosingTimer = window.setTimeout(() => {
        setIntroPhase((prev) => (prev !== 'gone' ? 'closing' : prev));
      }, filmVisibleMs - fadeOutMs);

      toGoneTimer = window.setTimeout(() => {
        setIntroPhase('gone');
      }, filmVisibleMs);
    };

    const checkReadyToTransition = () => {
      if (filmStartedRef.current) return;
      const elapsed = performance.now() - start;
      const vid = introVideoRef.current;
      const videoReady = !!vid && vid.readyState >= 2;
      if (videoReady && elapsed >= minSplashMs) {
        enterFilmPhase();
      } else if (videoReady) {
        window.setTimeout(enterFilmPhase, Math.max(0, minSplashMs - elapsed));
      }
    };

    kickVideo(false);

    const progressTimer = window.setInterval(() => {
      if (filmStartedRef.current) {
        window.clearInterval(progressTimer);
        return;
      }
      const elapsed = performance.now() - start;
      const vid = introVideoRef.current;
      const videoReady = !!vid && vid.readyState >= 2;
      const targetCap = videoReady ? 1 : 0.88;
      const p = Math.min(targetCap, elapsed / minSplashMs);
      setSplashProgress(p);
      if (videoReady && elapsed >= minSplashMs) {
        window.clearInterval(progressTimer);
        enterFilmPhase();
      }
    }, 35);

    backstopSplashTimer = window.setTimeout(() => {
      enterFilmPhase();
    }, maxSplashWaitMs);

    const vid = introVideoRef.current;
    const onReadyEvent = () => {
      kickVideo(false);
      checkReadyToTransition();
    };
    if (vid) {
      vid.addEventListener('loadeddata', onReadyEvent);
      vid.addEventListener('canplay', onReadyEvent);
      vid.addEventListener('playing', onReadyEvent);
    }

    const onUserGesture = () => {
      kickVideo(false);
    };
    window.addEventListener('pointerdown', onUserGesture, { passive: true });
    window.addEventListener('touchstart', onUserGesture, { passive: true });
    window.addEventListener('keydown', onUserGesture);

    return () => {
      window.clearInterval(progressTimer);
      if (backstopSplashTimer) window.clearTimeout(backstopSplashTimer);
      if (toClosingTimer) window.clearTimeout(toClosingTimer);
      if (toGoneTimer) window.clearTimeout(toGoneTimer);
      if (vid) {
        vid.removeEventListener('loadeddata', onReadyEvent);
        vid.removeEventListener('canplay', onReadyEvent);
        vid.removeEventListener('playing', onReadyEvent);
      }
      window.removeEventListener('pointerdown', onUserGesture);
      window.removeEventListener('touchstart', onUserGesture);
      window.removeEventListener('keydown', onUserGesture);
    };
  }, [introRunId]);

  const skipIntro = () => {
    filmStartedRef.current = true;
    setIntroPhase('closing');
    window.setTimeout(() => {
      setIntroPhase('gone');
    }, 350);
  };

  const replayIntro = () => {
    setMenuOpen(false);
    setIntroRunId((n) => n + 1);
  };

  // Application form state
  const [applicantName, setApplicantName] = useState('');
  const [participationFormat, setParticipationFormat] = useState(
    'Сооснователь синдиката (12 мест, Cascade Villa, прямой взнос без кредитов)'
  );
  const [essay, setEssay] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const currentVideo = VIDEO_SOURCES[activeVideoIndex];

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !contactInfo.trim() || !essay.trim()) {
      setFormError('Пожалуйста, заполните все поля заявки для рассмотрения Этическим советом.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
  };

  return (
    <div className="relative min-h-screen bg-black text-white font-display selection:bg-white/20 selection:text-white">
      {/* 4-Second Opening Intro Sequence (Splash #splash + Intro Film #intro at the very start) */}
      {introPhase !== 'gone' && (
        <div
          id="intro"
          style={{
            zIndex: 200,
            opacity: introPhase === 'closing' ? 0 : 1,
            transition: 'opacity 420ms ease',
          }}
          className={`fixed inset-0 bg-black flex items-center justify-center overflow-hidden ${
            introPhase === 'closing' ? 'pointer-events-none' : ''
          }`}
        >
          {/* Fallback gradient backdrop if video is still decoding first frame */}
          <div
            style={{
              background:
                'radial-gradient(circle at 50% 46%, #14301a 0%, #060c07 42%, #000000 72%)',
            }}
            className="absolute inset-0 pointer-events-none"
          />

          {/* Intro Film Video Layer (plays at 1.75x-2x speed, unobstructed fullscreen view) */}
          <video
            id="film"
            ref={introVideoRef}
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260922_195107_ed3f055a-3a13-4a71-b743-e10310454246.mp4"
            muted
            playsInline
            autoPlay
            loop
            preload="auto"
            disablePictureInPicture
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = 1.75;
            }}
            onPlay={(e) => {
              e.currentTarget.playbackRate = 1.75;
            }}
            className="relative w-full h-full object-cover"
          />

          {/* Subtle bottom-left caption during film (does not block center of the video) */}
          <div
            style={{ zIndex: 215 }}
            className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 pointer-events-none flex items-center gap-2.5 liquid-glass rounded-full px-4 py-2"
          >
            <BrandMark size={22} />
            <span className="text-xs font-serif tracking-tight text-white/90">
              SKY RIFT <em className="not-italic text-white/75">Долголетие</em> · Мезмай 750 м
            </span>
          </div>

          {/* Black Veil Layer (.veil) for smooth reveal transition */}
          <div
            style={{
              zIndex: 220,
              opacity: introPhase === 'closing' ? 1 : 0,
              transition: 'opacity 400ms ease',
            }}
            className="absolute inset-0 bg-black pointer-events-none"
          />

          {/* Initial Splash Screen Layer (#splash — holds until film is ready, ~0.65s) */}
          <div
            id="splash"
            style={{
              zIndex: 250,
              opacity: introPhase === 'splash' ? 1 : 0,
              transition: 'opacity 450ms ease',
            }}
            className={`absolute inset-0 bg-black flex flex-col items-center justify-center gap-6 ${
              introPhase === 'splash' ? '' : 'pointer-events-none'
            }`}
          >
            <div className="flex flex-col items-center gap-3">
              <BrandMark size={52} />
              <div className="font-serif text-3xl sm:text-5xl tracking-tight text-white">
                SKY RIFT <em className="not-italic">Долголетие</em>
              </div>
            </div>
            <div className="w-64 h-[1px] bg-white/15 overflow-hidden">
              <div
                id="bar"
                style={{
                  transform: `scaleX(${splashProgress})`,
                  transformOrigin: 'left center',
                  transition: 'transform 220ms ease-out',
                }}
                className="w-full h-full bg-white"
              />
            </div>
            <div className="text-[10px] tracking-widest uppercase text-white/45">
              Field Notes 2026 · Мезмай 750 м
            </div>
          </div>

          {/* Skip Button (button#skip) */}
          <button
            id="skip"
            onClick={skipIntro}
            style={{ zIndex: 260 }}
            className="absolute right-4 bottom-4 sm:right-6 sm:bottom-6 liquid-glass-strong rounded-full px-5 py-2.5 text-[11px] tracking-widest uppercase text-white/85 hover:text-white hover:scale-105 transition-transform"
          >
            Пропустить · 4с
          </button>
        </div>
      )}

      {/* Fixed Full-Screen Video Background at z-0 (deferred during splash so intro film gets 100% bandwidth) */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {introPhase !== 'splash' && (
          <video
            key={currentVideo.url}
            src={currentVideo.url}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover transition-opacity duration-700"
          />
        )}
      </div>

      {/* Navigation Drawer Modal */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-8 bg-black/80 backdrop-blur-xl">
          <div className="liquid-glass-strong w-full max-w-5xl rounded-3xl p-6 lg:p-10 text-white relative">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <BrandMark size={32} />
                <div>
                  <span className="font-semibold text-2xl tracking-tighter text-white block">
                    долголетие
                  </span>
                  <span className="text-xs text-white/60 tracking-widest uppercase">
                    Longevity Mountain Oasis · Мезмай 750 м
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-white hover:scale-105 transition-transform"
                aria-label="Закрыть меню"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
              {NAV_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="liquid-glass rounded-2xl p-4 text-left hover:scale-105 transition-transform flex items-center justify-between group"
                >
                  <div>
                    <span className="text-xs text-white/50 block mb-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-white/90">
                      {item.label}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/50 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <div className="text-xs text-white/60">
                ЗПК «Долголетие» · Апшеронский район, каньон реки Курджипс (750 м)
              </div>
              <button
                onClick={() => scrollToSection('application')}
                className="liquid-glass-strong rounded-full px-6 py-3 text-sm font-medium text-white hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
              >
                <span>Подать заявку в синдикат</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="liquid-glass-strong w-full max-w-2xl rounded-3xl p-6 lg:p-8 text-white">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                  Исходный документ проекта · {selectedDoc.file}
                </span>
                <h3 className="text-2xl font-medium text-white">{selectedDoc.title}</h3>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-white hover:scale-105 transition-transform shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-white/80 leading-relaxed mb-6">{selectedDoc.summary}</p>
            <div className="liquid-glass rounded-2xl p-4 mb-6 text-xs text-white/60 leading-relaxed">
              Полное содержание данного документа интегрировано в соответствующие разделы настоящего
              интерактивного мастер-плана (блоки 1–13). Для получения заверенного пакета документов
              ЗПК «Долголетие» и Term Sheet оставьте заявку для Этического совета.
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedDoc(null)}
                className="liquid-glass rounded-full px-5 py-2.5 text-xs text-white/80 hover:scale-105 transition-transform"
              >
                Закрыть
              </button>
              <button
                onClick={() => {
                  setSelectedDoc(null);
                  scrollToSection('application');
                }}
                className="liquid-glass-strong rounded-full px-5 py-2.5 text-xs text-white hover:scale-105 transition-transform flex items-center gap-2"
              >
                <span>Запросить полный пакет</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="liquid-glass-strong max-w-5xl w-full rounded-3xl p-4 lg:p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 px-2">
              <span className="text-sm font-medium text-white/90">{lightboxImage.title}</span>
              <button
                onClick={() => setLightboxImage(null)}
                className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-white hover:scale-105 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden max-h-[78vh] flex items-center justify-center bg-black/50">
              {/\.mp4$/i.test(lightboxImage.src) ? (
                <video
                  src={lightboxImage.src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="w-full h-full max-h-[75vh] object-contain"
                />
              ) : (
                <img
                  src={lightboxImage.src}
                  alt={lightboxImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full max-h-[75vh] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* BLOCK 0 & BLOCK 1: TWO-PANEL SPLIT HERO (LIQUID GLASS MORPHISM)       */}
      {/* ===================================================================== */}
      <section className="relative z-10 flex flex-col lg:flex-row min-h-screen">
        {/* LEFT PANEL: w-full lg:w-[52%] */}
        <div className="relative w-full lg:w-[52%] min-h-screen flex flex-col p-8 lg:p-12">
          {/* Liquid-glass-strong overlay (absolute inset-4 lg:inset-6 rounded-3xl) */}
          <div className="liquid-glass-strong absolute inset-4 lg:inset-6 rounded-3xl pointer-events-none" />

          {/* Inner Left Panel Content */}
          <div className="relative z-10 flex flex-col flex-1 justify-between">
            {/* Top Nav inside Left Panel */}
            <header className="flex items-center justify-between gap-4">
              <a
                href="#top"
                className="flex items-center gap-3 hover:scale-105 transition-transform"
              >
                <BrandMark size={32} />
                <span className="font-semibold text-2xl tracking-tighter text-white">
                  долголетие
                </span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  onClick={replayIntro}
                  title="Запустить вступительную анимацию (4 секунды)"
                  className="liquid-glass rounded-full px-3.5 py-2 text-xs text-white/90 flex items-center gap-1.5 hover:scale-105 transition-transform"
                >
                  <Play className="w-3 h-3" />
                  <span>Интро 4с</span>
                </button>
                <button
                  onClick={() => scrollToSection('manifesto')}
                  className="hidden sm:inline-flex liquid-glass rounded-full px-4 py-2 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  Манифест
                </button>
                <button
                  onClick={() => scrollToSection('architecture')}
                  className="hidden md:inline-flex liquid-glass rounded-full px-4 py-2 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  Архитектура
                </button>
                <button
                  onClick={() => scrollToSection('finance')}
                  className="hidden xl:inline-flex liquid-glass rounded-full px-4 py-2 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  Term Sheet
                </button>
                <button
                  onClick={() => setMenuOpen(true)}
                  className="liquid-glass rounded-full px-4 py-2 text-xs font-medium text-white flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <span>Меню</span>
                  <Menu className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Hero Center (flex-1, centered) */}
            <div className="flex-1 flex flex-col items-center justify-center text-center my-8 px-2">
              <div className="mb-6 hover:scale-105 transition-transform">
                <BrandMark size={80} />
              </div>

              <span className="text-xs tracking-widest uppercase text-white/60 mb-3">
                LONGEVITY MOUNTAIN OASIS · МЕЗМАЙ 750 М
              </span>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl tracking-[-0.05em] text-white leading-[1.03] max-w-2xl mb-4">
                SKY RIFT <em className="font-display not-italic font-medium text-white" style={{ fontFamily: "'Poppins', sans-serif", fontStyle: 'normal', fontWeight: 500 }}>Долголетие</em>
              </h1>

              <p className="text-xs sm:text-sm text-white/75 max-w-xl leading-relaxed mb-7">
                Первый в мире автономный научно-климатический оазис активного долголетия («Голубая
                зона 2.0») в закрытой горной котловине посёлка Мезмай в каньоне реки Курджипс.
                Создан для радикального продления здоровой жизни (
                <span className="font-serif italic text-white/90">Healthspan</span>) и доказанного
                поворота биологического возраста вспять на 5–10 лет.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 mb-7">
                <button
                  onClick={() => scrollToSection('retreat')}
                  className="liquid-glass-strong rounded-full pl-3 pr-6 py-2.5 text-sm font-medium text-white flex items-center gap-3 hover:scale-105 active:scale-95 transition-transform"
                >
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                    <Download className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>Запросить 3-дневный ретрит в Мезмае</span>
                </button>

                <button
                  onClick={() => scrollToSection('biomarkers')}
                  className="liquid-glass rounded-full px-5 py-3 text-xs font-medium text-white/80 hover:text-white hover:scale-105 active:scale-95 transition-transform"
                >
                  Изучить научный протокол
                </button>
              </div>

              {/* Three Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => scrollToSection('location')}
                  className="liquid-glass rounded-full px-4 py-1.5 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  Голубая зона 2.0 · 750 м
                </button>
                <button
                  onClick={() => scrollToSection('hydro')}
                  className="liquid-glass rounded-full px-4 py-1.5 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  100% Net-Zero Микро-ГЭС
                </button>
                <button
                  onClick={() => scrollToSection('architecture')}
                  className="liquid-glass rounded-full px-4 py-1.5 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  40 биоклиматических резиденций
                </button>
              </div>
            </div>

            {/* Bottom Quote */}
            <div className="text-center pt-2">
              <div className="text-xs tracking-widest uppercase text-white/50 mb-1.5">
                VISIONARY LONGEVITY ARCHITECTURE
              </div>
              <p className="text-sm sm:text-base text-white/90 mb-2">
                <span className="font-display">«Мы спроектировали </span>
                <span className="font-serif italic text-white/80">
                  среду, где биологическое время
                </span>
                <span className="font-display"> течёт вспять.»</span>
              </p>
              <div className="flex items-center justify-center gap-3 text-[11px] tracking-widest uppercase text-white/60">
                <span className="w-8 h-[1px] bg-white/30" />
                <span>ЗПК «ДОЛГОЛЕТИЕ» · СИНДИКАТ 12 СООСНОВАТЕЛЕЙ</span>
                <span className="w-8 h-[1px] bg-white/30" />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: w-full lg:w-[48%] (responsive on all screens) */}
        <div className="flex w-full lg:w-[48%] min-h-screen flex-col justify-between p-4 sm:p-8 lg:p-10 gap-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Social Icons & Navigation Pill */}
            <div className="liquid-glass rounded-full px-4 py-2 flex items-center gap-4">
              <a
                href="#manifesto"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('manifesto');
                }}
                className="text-white hover:text-white/80 transition-colors hover:scale-105"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#charter"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('charter');
                }}
                className="text-white hover:text-white/80 transition-colors hover:scale-105"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="#architecture"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('architecture');
                }}
                className="text-white hover:text-white/80 transition-colors hover:scale-105"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <button
                onClick={() => scrollToSection('application')}
                className="text-white hover:text-white/80 transition-colors flex items-center gap-1 text-xs pl-1"
              >
                <span>Синдикат 12 мест</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Account / Syndicate Button + Sparkles Icon Button */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => scrollToSection('application')}
                className="liquid-glass rounded-full px-5 py-2 text-xs font-medium text-white hover:scale-105 transition-transform"
              >
                Подать заявку в синдикат
              </button>
              <button
                onClick={() =>
                  setActiveVideoIndex((prev) => (prev + 1) % VIDEO_SOURCES.length)
                }
                title="Переключить живую видео-панораму каньона"
                className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-white hover:scale-105 transition-transform"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Feature Section (mt-auto): Outer liquid-glass container with rounded-[2.5rem] */}
          <div className="mt-auto liquid-glass rounded-[2.5rem] p-4 sm:p-5 flex flex-col gap-4">
            {/* Two side-by-side cards: "Processing" (Wand2) and "Growth Archive" (BookOpen) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => scrollToSection('biomarkers')}
                className="liquid-glass rounded-3xl p-4 sm:p-5 text-left hover:scale-105 transition-transform"
              >
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mb-2.5">
                  <Wand2 className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">
                  Эпигенетический процессинг
                </h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  Часы DunedinPACE, GrimAge и Horvath Clock. Откат биовозраста на −5…−10 лет за 24
                  месяца.
                </p>
              </button>

              <button
                onClick={() => scrollToSection('hydro')}
                className="liquid-glass rounded-3xl p-4 sm:p-5 text-left hover:scale-105 transition-transform"
              >
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mb-2.5">
                  <BookOpen className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">
                  Архив автономии и роста
                </h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  Бесплотинная микро-ГЭС 125–200 кВт на р. Курджипс, BESS 500 кВт·ч и пермакультура
                  0-км.
                </p>
              </button>
            </div>

            {/* Bottom card: live camera switcher & ecosystem summary */}
            <div className="liquid-glass rounded-3xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-medium text-white">
                    Экосистема Мезмай · 50–100 жителей по «числу Данбара»
                  </h4>
                  <p className="text-[11px] sm:text-xs text-white/60">
                    Камера фона: {currentVideo.label} — {currentVideo.subtitle}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  setActiveVideoIndex((prev) => (prev + 1) % VIDEO_SOURCES.length)
                }
                className="liquid-glass-strong rounded-full px-3.5 py-1.5 text-xs text-white flex items-center gap-1.5 hover:scale-105 transition-transform"
              >
                <span>Сменить камеру</span>
                <Play className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* FLAGSHIP MASTERPLAN PANORAMA & HERO KPI BAR                           */}
      {/* ===================================================================== */}
      <section className="relative z-10 px-4 sm:px-8 lg:px-12 pt-6 pb-16">
        <div className="max-w-7xl mx-auto">
          {/* Full-Scale Flagship Masterplan Photo Showcase */}
          <div className="liquid-glass-strong rounded-[2.5rem] p-4 sm:p-6 lg:p-8 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5 px-2">
              <div>
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1.5">
                  ГЕНЕРАЛЬНАЯ АРХИТЕКТУРНАЯ ДОМИНАНТА · КАНЬОН РЕКИ КУРДЖИПС (600–770 М)
                </span>
                <h2 className="text-2xl sm:text-4xl font-medium tracking-tight text-white">
                  Панорама биофильного оазиса{' '}
                  <em className="font-serif italic text-white/85">SKY RIFT Долголетие</em>
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() =>
                    setLightboxImage({
                      src: GALLERY_PHOTOS.canyonRiver,
                      title:
                        'SKY RIFT Долголетие — Генеральная панорама каскадных резиденций в каньоне реки Курджипс (750 м)',
                    })
                  }
                  className="liquid-glass-strong rounded-full px-5 py-2.5 text-xs font-medium text-white flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <Plus className="w-4 h-4" />
                  <span>Смотреть в полном разрешении</span>
                </button>
              </div>
            </div>

            <div
              onClick={() =>
                setLightboxImage({
                  src: GALLERY_PHOTOS.canyonRiver,
                  title:
                    'SKY RIFT Долголетие — Генеральная панорама каскадных резиденций в каньоне реки Курджипс (750 м)',
                })
              }
              className="relative rounded-3xl overflow-hidden cursor-pointer group bg-black/40"
            >
              <img
                src={GALLERY_PHOTOS.canyonRiver}
                alt="Генеральная панорама биофильного кластера SKY RIFT Долголетие в каньоне реки Курджипс"
                referrerPolicy="no-referrer"
                className="w-full h-[460px] sm:h-[640px] lg:h-[820px] xl:h-[900px] object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

              {/* Overlay Architectural Sector Badges at Bottom */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="liquid-glass-strong rounded-2xl p-3.5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-0.5">
                    ВЕРХНИЙ ЯРУС · 730–770 М
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-white">
                    Консольные террасы и скальный велнес-центр
                  </div>
                </div>
                <div className="liquid-glass-strong rounded-2xl p-3.5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-0.5">
                    СРЕДНИЙ ЯРУС · 620–670 М
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-white">
                    14 Cascade Villas и 20 Valley Studios с зелёными крышами
                  </div>
                </div>
                <div className="liquid-glass-strong rounded-2xl p-3.5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-0.5">
                    МОСТОВОЙ СТВОР · 600–650 М
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-white">
                    Арочные пешеходные переходы и 6 модулей Sky Capsule
                  </div>
                </div>
                <div className="liquid-glass-strong rounded-2xl p-3.5">
                  <div className="text-[10px] uppercase tracking-widest text-white/60 mb-0.5">
                    УРЕЗ ВОДЫ · ЭФФЕКТ ЛЕНАРДА
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-white">
                    Набережная р. Курджипс, термальный каскад и микро-ГЭС
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Video Switcher Strip */}
          <div className="liquid-glass-strong rounded-3xl p-4 sm:p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-white/50 block">
                  ЖИВАЯ ВИДЕО-АТМОСФЕРА КЛАСТЕРА (Z-0 LOOP)
                </span>
                <h2 className="text-lg font-medium text-white">
                  Переключение видовых камер биофильного оазиса «Долголетие»
                </h2>
              </div>
              <span className="text-xs text-white/60">
                Активный поток: <strong className="text-white">{currentVideo.label}</strong> —{' '}
                {currentVideo.subtitle}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {VIDEO_SOURCES.map((vid, index) => {
                const isActive = index === activeVideoIndex;
                return (
                  <button
                    key={vid.id}
                    onClick={() => setActiveVideoIndex(index)}
                    className={`${
                      isActive ? 'liquid-glass-strong bg-white/15' : 'liquid-glass'
                    } rounded-2xl p-3 text-left hover:scale-105 transition-transform flex flex-col justify-between`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-white/50 tabular-nums">
                        КАМЕРА 0{index + 1}
                      </span>
                      <Play
                        className={`w-3 h-3 ${isActive ? 'text-white' : 'text-white/40'}`}
                      />
                    </div>
                    <div className="text-xs font-medium text-white leading-snug">
                      {vid.label}
                    </div>
                    <div className="text-[10px] text-white/50 mt-0.5 truncate">{vid.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hero KPI Trust Counters (6 items from Block 1) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HERO_KPIS.map((kpi) => (
              <div
                key={kpi.value}
                className="liquid-glass-strong rounded-3xl p-6 hover:scale-105 transition-transform"
              >
                <div className="text-3xl lg:text-4xl font-medium tracking-tight text-white mb-2 tabular-nums">
                  {kpi.value}
                </div>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 2: НАУЧНЫЙ МАНИФЕСТ «ГОЛУБАЯ ЗОНА 2.0»                          */}
      {/* ===================================================================== */}
      <section id="manifesto" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 02 · НАУЧНЫЙ МАНИФЕСТ
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Почему «Голубая зона 2.0» — это проект уровня{' '}
                <em className="font-serif italic text-white/80">Нобелевской премии</em>
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Современный мегаполис — это среда хронического биологического истощения. Успешные,
                созидающие люди платят за жизнь в крупных городах невидимую цену, теряя от{' '}
                <strong className="text-white">10 до 15 лет</strong> активного, ясного и
                продуктивного долголетия (<em className="font-serif italic">Healthspan</em>).
              </p>
            </div>

            {/* Problem: 3 Pillars of Urban Depletion */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-12">
              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  01 · ТОКСИЧЕСКИЙ УДАР ПО КЛЕТКАМ
                </span>
                <h3 className="text-lg font-medium text-white mb-2">
                  Системное воспаление (Inflammaging)
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Постоянное вдыхание ультрадисперсных частиц PM2.5, выхлопных газов и тяжёлых
                  металлов запускает системное фоновое воспаление (<em>inflammaging</em>),
                  повреждающее эндотелий сосудов и ДНК.
                </p>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  02 · СЕНСОРНАЯ И ГОРМОНАЛЬНАЯ ПЕРЕГРУЗКА
                </span>
                <h3 className="text-lg font-medium text-white mb-2">
                  Разрушение циркадных ритмов
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Круглосуточный техногенный шум, световое загрязнение синим спектром экранов и
                  отсутствие ночной темноты разрушают выработку мелатонина, ломают циркадные ритмы
                  и держат симпатическую нервную систему в состоянии перманентного стресса.
                </p>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  03 · ИЛЛЮЗИЯ КРАТКОСРОЧНОГО ОТДЫХА
                </span>
                <h3 className="text-lg font-medium text-white mb-2">
                  Откат биомаркеров в мегаполисе
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Традиционные клиники и санатории дают лишь временную передышку на 2–3 недели,
                  после чего человек возвращается в разрушающую городскую матрицу, и все
                  биомаркеры стремительно откатываются назад.
                </p>
              </div>
            </div>

            {/* Scientific Breakthrough: 5 Fundamental Circuits */}
            <div className="mb-12">
              <h3 className="text-2xl sm:text-3xl font-medium text-white mb-3">
                Научный прорыв: От случайного долголетия к{' '}
                <em className="font-serif italic text-white/80">управляемой среде</em>
              </h3>
              <p className="text-sm text-white/70 max-w-4xl leading-relaxed mb-6">
                Традиционные «голубые зоны» мира (Сардиния, Икария, Окинава) сложились стихийно —
                благодаря сочетанию горного рельефа, чистого воздуха, естественной физической
                активности, цельной пищи и плотных социальных связей. Проект «Долголетие» переводит
                этот феномен на уровень точной междисциплинарной науки и инженерии, соединяя пять
                фундаментальных контуров в единую управляемую экосистему:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">КОНТУР 01 · ТЕЛО</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Климатотерапия и физиология
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Контролируемое воздействие высоты 750 м, хвойных фитонцидов, гидроаэроионов
                    водопадов и горной воды на митохондриальный биогенез и сосудистое русло.
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">КОНТУР 02 · ПСИХИКА</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Психоэкология и декомпрессия
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Возвращение естественных закатно-рассветных циркадных ритмов, абсолютный
                    акустический покой и концепция Slow Living без городского тайм-менеджмента.
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">
                    КОНТУР 03 · ПРОСТРАНСТВО
                  </div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Биофильная урбанистика
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Архитектура из живого дерева и камня, встроенная в рельеф и стимулирующая
                    естественное движение (Nudge Architecture) без ДВС-транспорта.
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">
                    КОНТУР 04 · СМЫСЛ И СВЯЗЬ
                  </div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Социальный капитал и «Икигай»
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Защита от главной причины старения — социальной изоляции; объединение
                    интеллектуалов, врачей, инженеров и творцов в сообщество доверия по «числу
                    Данбара» (50–100 человек).
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">
                    КОНТУР 05 · МЕТАБОЛИЗМ
                  </div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Ресурсная база и нутригеномика 0-км
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">
                    Живая родниковая вода с отрицательным ОВП и локальное пермакультурное
                    земледелие без пестицидов и ультрапереработанной еды.
                  </p>
                </div>
              </div>
            </div>

            {/* Global Scientific Discovery Ambition */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="max-w-4xl">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                  АМБИЦИЯ МИРОВОГО НАУЧНОГО ОТКРЫТИЯ
                </span>
                <h4 className="text-xl font-medium text-white mb-2">
                  Первая в мире непрерывная лонгитюдная когорта наблюдения в идеальном микроклимате
                </h4>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                  Все резиденты посёлка (на добровольной основе и в строго деперсонализированном
                  виде) образуют научную когорту. Наша задача — собрать неопровержимую
                  доказательную базу и опубликовать в ведущих рецензируемых научных журналах (
                  <strong className="text-white">
                    Nature Aging, Cell, Aging Cell, The Lancet Healthy Longevity
                  </strong>
                  ) результаты исследования, доказывающие возможность системного замедления темпов
                  старения (<em>Pace of Aging</em>) и достоверного поворота эпигенетических часов
                  вспять на <strong className="text-white">5–10 лет за первые 2 года</strong>{' '}
                  постоянного проживания в Мезмае.
                </p>
              </div>
              <button
                onClick={() => scrollToSection('biomarkers')}
                className="liquid-glass-strong rounded-full px-6 py-3 text-xs font-medium text-white shrink-0 hover:scale-105 transition-transform flex items-center gap-2"
              >
                <span>Панель биомаркеров</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 3: ГЕОГРАФИЯ, КЛИМАТОФИЗИКА И ТОПОГРАФИЯ ЛОКАЦИИ МЕЗМАЙ (750 М) */}
      {/* ===================================================================== */}
      <section id="location" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
              <div className="lg:col-span-7">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  БЛОК 03 · ГЕОГРАФИЯ, КЛИМАТОФИЗИКА И ТОПОГРАФИЯ
                </span>
                <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                  Почему именно Мезмай:{' '}
                  <em className="font-serif italic text-white/80">защитный купол</em> на высоте 750
                  метров
                </h2>
                <p className="text-sm text-white/75 leading-relaxed mb-6">
                  Посёлок Мезмай расположен в глубокой межгорной котловине бассейна реки{' '}
                  <strong className="text-white">Курджипс</strong> (Апшеронский район, Краснодарский
                  край) на отметке 750 метров над уровнем моря. Природа создала здесь защищённый
                  микроклиматический оазис:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="liquid-glass rounded-2xl p-4">
                    <h3 className="text-sm font-medium text-white mb-1">Тройной горный щит</h3>
                    <p className="text-xs text-white/65 leading-relaxed">
                      С трёх сторон котловину закрывают хребты Гуама, Азиш-Тау и отвесные скальные
                      стены (Орлиная полка / Скала Ленина), полностью отсекая холодные «норд-осты»,
                      степные суховеи и промышленный смог равнин.
                    </p>
                  </div>

                  <div className="liquid-glass rounded-2xl p-4">
                    <h3 className="text-sm font-medium text-white mb-1">
                      Точка оптимума — 750 м (HIF-1α)
                    </h3>
                    <p className="text-xs text-white/65 leading-relaxed">
                      Нет риска горной болезни, но мягкое снижение парциального давления кислорода
                      активирует фактор HIF-1α, стимулирует эритропоэтин, капилляризацию миокарда и
                      обновление митохондрий.
                    </p>
                  </div>

                  <div className="liquid-glass rounded-2xl p-4">
                    <h3 className="text-sm font-medium text-white mb-1">
                      Эффект Ленарда (10 000–35 000 ионов/см³)
                    </h3>
                    <p className="text-xs text-white/65 leading-relaxed">
                      Реликтовая кавказская пихта (<em>Abies nordmanniana</em>), бук, самшит и тис
                      насыщают воздух фитонцидами, а водопады Исиченко, Чинарский и Университетский
                      генерируют мощный поток отрицательных гидроаэроионов.
                    </p>
                  </div>

                  <div className="liquid-glass rounded-2xl p-4">
                    <h3 className="text-sm font-medium text-white mb-1">
                      Реликтовая карстовая гидрология
                    </h3>
                    <p className="text-xs text-white/65 leading-relaxed">
                      Самотёчный каптаж скальных родников Лагонакского нагорья: естественная
                      фильтрация через известняки, баланс кальция и магния и отрицательный ОВП,
                      снижающий окислительный стресс.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-4">
                <div
                  onClick={() =>
                    setLightboxImage({
                      src: GALLERY_PHOTOS.locationCanyonVideo,
                      title: 'Каньон реки Курджипс и биофильные террасы кластера Мезмай (750 м)',
                    })
                  }
                  className="liquid-glass rounded-3xl p-3 cursor-pointer hover:scale-105 transition-transform"
                >
                  <video
                    src={GALLERY_PHOTOS.locationCanyonVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-96 sm:h-[480px] lg:h-[540px] object-cover object-center rounded-2xl"
                  />
                  <div className="px-2 pt-3 pb-1 flex items-center justify-between text-xs text-white/70">
                    <span>Каньон реки Курджипс · Террасы 620–770 м</span>
                    <span className="text-white/50">Увеличить</span>
                  </div>
                </div>

                <div
                  onClick={() =>
                    setLightboxImage({
                      src: GALLERY_PHOTOS.thermalSteamCascade,
                      title: 'Гидроаэроионизация и эффект Ленарда над каскадами Курджипса',
                    })
                  }
                  className="liquid-glass rounded-3xl p-3 cursor-pointer hover:scale-105 transition-transform"
                >
                  <img
                    src={GALLERY_PHOTOS.thermalSteamCascade}
                    alt="Водопады и каскады реки Курджипс — эффект Ленарда"
                    referrerPolicy="no-referrer"
                    className="w-full h-52 object-cover rounded-2xl"
                  />
                  <div className="px-2 pt-3 pb-1 flex items-center justify-between text-xs text-white/70">
                    <span>Эффект Ленарда · 10 000–35 000 отрицательных ионов/см³</span>
                    <span className="text-white/50">Увеличить</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Topographic Audit Table (4 Sectors) */}
            <div className="mb-10">
              <h3 className="text-xl sm:text-2xl font-medium text-white mb-4">
                Топографический аудит и посадка объектов на 4 сектора рельефа
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TOPOGRAPHY_SECTORS.map((sec) => (
                  <div key={sec.sector} className="liquid-glass rounded-3xl p-6">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-white/90">{sec.sector}</span>
                      <span className="liquid-glass rounded-full px-3 py-1 text-xs text-white tabular-nums shrink-0">
                        {sec.altitude}
                      </span>
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed mb-3">{sec.geology}</p>
                    <div className="text-xs text-white/85 font-medium">{sec.purpose}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Transport Decompression & Privacy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  КОНТРОЛИРУЕМЫЙ ВЪЕЗД
                </div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Доступ организован через Апшеронский район и станицу Нижегородскую с полным
                  отсечением массового праздного туризма.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  СКРЫТЫЙ ПЕРИМЕТР
                </div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Подъездная дорога уводится в скальный тоннель и на обходные эстакады к
                  перехватывающему паркингу на границе посёлка.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  100% ЗОНА БЕЗ ДВС
                </div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Внутри посёлка запрещены автомобили с ДВС. Передвижение по терренкурам, на
                  велосипедах, бесшумных электрокарах и локальных фуникулёрах.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  ВЕРТОЛЁТНЫЙ ТЕРМИНАЛ
                </div>
                <p className="text-xs text-white/75 leading-relaxed">
                  На верхнем скальном терминале оборудована площадка для быстрого трансфера
                  резидентов и экстренной санитарной авиации.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 4: БИОФИЛЬНАЯ УРБАНИСТИКА И АРХИТЕКТУРА ЖИЛЫХ РЕЗИДЕНЦИЙ         */}
      {/* ===================================================================== */}
      <section id="architecture" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 04 · БИОФИЛЬНАЯ УРБАНИСТИКА И ЖИЛОЙ ФОНД (40 ЮНИТОВ)
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Архитектура живого камня и бука по{' '}
                <em className="font-serif italic text-white/80">«числу Данбара»</em>
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Первая очередь кластера строго рассчитана на{' '}
                <strong className="text-white">50–100 постоянных жителей (35–45 домохозяйств)</strong>{' '}
                и включает 40 жилых юнитов трёх форматов. Каждый резидент знает каждого лично,
                исключена городская анонимность и формируется среда глубокого психологического
                доверия.
              </p>
            </div>

            {/* 6 Bioclimatic Engineering Standards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  Nudge Architecture (10 000–15 000 шагов)
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  Сеть градуированных горных терренкуров вдоль Гуамского и Курджипского ущелий
                  встроена в маршруты между домом, оранжереями и велнес-центром — движение без
                  принуждения.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  Эксплуатируемые зелёные крыши
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  Кровли засажены горным разнотравьем для пассивной терморегуляции, сбора дождевой
                  влаги и визуального растворения зданий в склонах каньона + интегрированные
                  фотопанели.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  Прямой забор воздуха из пихтового пояса
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  Приточная система вентиляции с фильтрацией, рекуперацией тепла и подачей воздуха,
                  насыщенного смолистыми фитонцидами кавказской пихты.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  Циркадное освещение (6500K → 1800K)
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  Автоматический сдвиг цветовой температуры от бодрящего дневного спектра утром до
                  янтарного вечером для запуска синтеза мелатонина + 100% Blackout в спальнях.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  ЭМП-гигиена ночного покоя
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  В зонах сна выполнено полное экранирование электромагнитных полей и используются
                  исключительно проводные сетевые протоколы.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <h3 className="text-sm font-medium text-white mb-1">
                  Гипоаллергенные природные материалы
                </h3>
                <p className="text-xs text-white/65 leading-relaxed">
                  Стабилизированный массив кавказского бука и ясеня, мезмайский известняк,
                  вулканический камень, сланец и необработанный органический лён.
                </p>
              </div>
            </div>

            {/* Interactive Typology Selector Tabs */}
            <div className="flex flex-wrap gap-3 mb-8">
              {RESIDENCE_TYPOLOGIES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTypology(t.id)}
                  className={`${
                    activeTypology === t.id ? 'liquid-glass-strong bg-white/15' : 'liquid-glass'
                  } rounded-full px-6 py-3 text-xs sm:text-sm font-medium text-white hover:scale-105 transition-transform`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            {/* Display All 3 Typologies with Full Unabridged Details */}
            <div className="flex flex-col gap-8">
              {RESIDENCE_TYPOLOGIES.map((typology) => {
                const isHighlighted = typology.id === activeTypology;
                return (
                  <div
                    key={typology.id}
                    className={`${
                      isHighlighted ? 'liquid-glass-strong' : 'liquid-glass'
                    } rounded-3xl p-6 sm:p-8 transition-all`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                      <div>
                        <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                          {typology.subtitle}
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-medium text-white">
                          {typology.name}
                        </h3>
                      </div>
                      <div className="liquid-glass rounded-full px-5 py-2 text-xs sm:text-sm text-white tabular-nums self-start lg:self-auto">
                        Площадь: {typology.area}
                      </div>
                    </div>

                    <p className="text-sm text-white/75 leading-relaxed mb-6">
                      {typology.description}
                    </p>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-7 flex flex-col gap-4">
                        {typology.zones.map((z) => (
                          <div key={z.title} className="liquid-glass rounded-2xl p-5">
                            <h4 className="text-sm font-medium text-white mb-3">{z.title}</h4>
                            <ul className="space-y-2.5">
                              {z.items.map((item) => (
                                <li
                                  key={item}
                                  className="text-xs sm:text-sm text-white/75 leading-relaxed flex items-start gap-2.5"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-white/60 mt-2 shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                        <div
                          onClick={() =>
                            setLightboxImage({
                              src: typology.image,
                              title: `${typology.name} — Экстерьер и посадка в рельеф`,
                            })
                          }
                          className="col-span-2 liquid-glass rounded-2xl p-2 cursor-pointer hover:scale-105 transition-transform"
                        >
                          <img
                            src={typology.image}
                            alt={typology.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-80 sm:h-96 lg:h-[420px] object-cover object-center rounded-xl"
                          />
                        </div>
                        <div
                          onClick={() =>
                            setLightboxImage({
                              src: typology.secondaryImage,
                              title: `${typology.name} — Интерьер и биоклиматическое пространство`,
                            })
                          }
                          className="liquid-glass rounded-2xl p-2 cursor-pointer hover:scale-105 transition-transform"
                        >
                          <img
                            src={typology.secondaryImage}
                            alt={`${typology.name} интерьер`}
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover rounded-xl"
                          />
                        </div>
                        <div
                          onClick={() =>
                            setLightboxImage({
                              src: typology.thirdImage,
                              title: `${typology.name} — Панорамные террасы и камень`,
                            })
                          }
                          className="liquid-glass rounded-2xl p-2 cursor-pointer hover:scale-105 transition-transform"
                        >
                          <img
                            src={typology.thirdImage}
                            alt={`${typology.name} деталь`}
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover rounded-xl"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 5: СКАЛЬНЫЙ НАУЧНО-КЛИНИЧЕСКИЙ И ВЕЛНЕС-КОМПЛЕКС                */}
      {/* ===================================================================== */}
      <section id="wellness" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
              <div className="lg:col-span-7">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  БЛОК 05 · КОНСОЛЬНЫЙ ЦЕНТР НА ЮГО-ВОСТОЧНОМ УСТУПЕ (730–770 М)
                </span>
                <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                  Скальный научно-клинический и{' '}
                  <em className="font-serif italic text-white/80">велнес-комплекс</em>
                </h2>
                <p className="text-sm text-white/75 leading-relaxed">
                  Консольное здание комплекса врезано в монолит верхнеюрского известняка на высоте
                  730–770 м и нависает над каньоном в стилистике Орлиной полки с панорамным обзором
                  на 270°, распределяясь на три функциональных вертикальных уровня.
                </p>
              </div>
              <div className="lg:col-span-5">
                <div
                  onClick={() =>
                    setLightboxImage({
                      src: GALLERY_PHOTOS.cantileverWellness,
                      title: 'Консольный научно-клинический и велнес-центр на высоте 750 м',
                    })
                  }
                  className="liquid-glass rounded-3xl p-3 cursor-pointer hover:scale-105 transition-transform"
                >
                  <img
                    src={GALLERY_PHOTOS.cantileverWellness}
                    alt="Скальный консольный научно-велнес комплекс над ущельем Мезмая"
                    referrerPolicy="no-referrer"
                    className="w-full h-64 object-cover rounded-2xl"
                  />
                  <div className="px-2 pt-2 text-xs text-white/60 flex justify-between">
                    <span>Консольная терраса над пропастью ущелья (270° обзор)</span>
                    <span>Увеличить</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Верхний уровень */}
              <div className="liquid-glass rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                    ВЕРХНИЙ УРОВЕНЬ · ВОДА И СОЗНАНИЕ
                  </span>
                  <h3 className="text-xl font-medium text-white mb-4">Mind & Body Recovery</h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-white/75 leading-relaxed">
                    <li>
                      <strong className="text-white">
                        Консольный панорамный инфинити-бассейн:
                      </strong>{' '}
                      вылет прямо над пропастью ущелья; наполнен структурированной родниковой водой
                      с круглогодичным подогревом от геотермальных тепловых насосов и
                      трансформаторов малой ГЭС.
                    </li>
                    <li>
                      <strong className="text-white">
                        Залы нейромедитации, йоги и звукотерапии:
                      </strong>{' '}
                      панорамные пространства с обзором на 270° для дыхательных практик (пранаяма,
                      протоколы по методу Вима Хофа) и акустических сессий.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Средний уровень */}
              <div className="liquid-glass-strong rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                    СРЕДНИЙ УРОВЕНЬ · ДОКАЗАТЕЛЬНАЯ КЛИНИКА
                  </span>
                  <h3 className="text-xl font-medium text-white mb-4">
                    Longevity & Biohacking Clinic
                  </h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-white/75 leading-relaxed">
                    <li>
                      <strong className="text-white">
                        Лаборатория эпигенетики и предиктивной медицины:
                      </strong>{' '}
                      локальный диагностический хаб оперативного мониторинга биологического
                      возраста, метаболома, воспалительного статуса и нейромедиаторов.
                    </li>
                    <li>
                      <strong className="text-white">
                        Интервальная гипокси-гипероксическая терапия (IHHT / Cellgym):
                      </strong>{' '}
                      прецизионные аппараты для клеточной тренировки митохондрий.
                    </li>
                    <li>
                      <strong className="text-white">Гипербарический блок (HBOT):</strong>{' '}
                      современные барокамеры интервальной гипероксигенации для ускорения регенерации
                      тканей и ангиогенеза.
                    </li>
                    <li>
                      <strong className="text-white">Криотерапевтический модуль (−110 °C):</strong>{' '}
                      криокапсулы сверхнизких температур для системного противовоспалительного
                      эффекта, выброса эндорфинов и активации бурого жира.
                    </li>
                    <li>
                      <strong className="text-white">
                        Кабинет инфузионной и пептидной терапии:
                      </strong>{' '}
                      персонализированные капельницы с предшественниками NAD+, пептидными
                      биорегуляторами и антиоксидантами строго по результатам лабораторного среза.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Нижний уровень */}
              <div className="liquid-glass rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                    НИЖНИЙ УРОВЕНЬ · ТЕПЛО И ХОЛОД
                  </span>
                  <h3 className="text-xl font-medium text-white mb-4">Термальный СПА-каньон</h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-white/75 leading-relaxed">
                    <li>
                      <strong className="text-white">Альпийские фитопарные:</strong> кедровые бани с
                      использованием свежих эндемиков Мезмая — кавказской пихты, можжевельника и
                      горной сосны.
                    </li>
                    <li>
                      <strong className="text-white">Контрастные каскады:</strong> чередование
                      горячих родниковых купелей с ледяными чашами, питаемыми проточной водой
                      водопадов.
                    </li>
                    <li>
                      <strong className="text-white">Флоатинг-капсулы нулевой гравитации:</strong>{' '}
                      ванны с высокой концентрацией магниевой соли, полностью снимающие нагрузку с
                      позвоночника, суставов и центральной нервной системы.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 6: НАУЧНО-МЕДИЦИНСКИЙ ПРОТОКОЛ БИОМАРКЕРОВ                      */}
      {/* ===================================================================== */}
      <section id="biomarkers" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 06 · ДОКАЗАТЕЛЬНАЯ ГЕРОНТОЛОГИЯ И ЛОНГИТЮДНЫЙ ТРЕКИНГ
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Научно-медицинский протокол{' '}
                <em className="font-serif italic text-white/80">биомаркеров</em>
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Цель медицинской программы проекта «Долголетие» — не субъективное «самочувствие», а{' '}
                <strong className="text-white">
                  объективная лабораторная фиксация замедления скорости старения (Pace of Aging)
                </strong>{' '}
                и системного омоложения организма резидентов.
              </p>
            </div>

            {/* График замеров */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              <div className="liquid-glass rounded-2xl p-5">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  ЭТАП 01 · BASELINE
                </div>
                <div className="text-base font-medium text-white mb-1">Входное тестирование</div>
                <p className="text-xs text-white/65">
                  Полный эпигенетический, метаболомный и функциональный срез в день заезда резидента.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  ЭТАП 02 · КОНТРОЛЬНЫЕ СРЕЗЫ
                </div>
                <div className="text-base font-medium text-white mb-1">
                  90 дней · 6 месяцев · Ежегодно
                </div>
                <p className="text-xs text-white/65">
                  Верификация динамики метилирования ДНК, длины теломер и сосудистого возраста.
                </p>
              </div>
              <div className="liquid-glass rounded-2xl p-5">
                <div className="text-xs uppercase tracking-widest text-white/50 mb-1">
                  ЭТАП 03 · ПАССИВНЫЙ ТРЕКИНГ
                </div>
                <div className="text-base font-medium text-white mb-1">
                  Сон, HRV и CGM без стресса
                </div>
                <p className="text-xs text-white/65">
                  Деликатный сбор данных ночного сна, вариабельности ритма сердца (HRV) и глюкозы
                  без психологического давления.
                </p>
              </div>
            </div>

            {/* 4 Panels of Biological Age Diagnostics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  ПАНЕЛЬ 01 · МОЛЕКУЛЯРНО-КЛЕТОЧНЫЙ УРОВЕНЬ
                </span>
                <h3 className="text-lg font-medium text-white mb-3">
                  Эпигенетика, теломеры и сиртуины
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">Эпигенетические часы метилирования ДНК:</strong>{' '}
                    расчёт по трём ведущим мировым алгоритмам —{' '}
                    <strong className="text-white">DunedinPACE</strong> (скорость текущего
                    старения), <strong className="text-white">GrimAge</strong> (прогнозная
                    продолжительность здоровой жизни) и{' '}
                    <strong className="text-white">Horvath Clock</strong> (биологический возраст
                    тканей относительно паспортного).
                  </li>
                  <li>
                    <strong className="text-white">Длина теломер лейкоцитов:</strong> измерение
                    методами qPCR / Flow-FISH для оценки клеточного резерва деления.
                  </li>
                  <li>
                    <strong className="text-white">Метаболомный и протеомный профили:</strong>{' '}
                    спектрометрия ключевых метаболитов, соотношение{' '}
                    <strong className="text-white">NAD+/NADH</strong>, оценка активности белков
                    долголетия — сиртуинов (<strong className="text-white">SIRT1, SIRT3</strong>).
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  ПАНЕЛЬ 02 · INFLAMMAGING
                </span>
                <h3 className="text-lg font-medium text-white mb-3">
                  Системное воспаление и липидный баланс мембран
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">
                      Высокочувствительный С-реактивный белок (hs-CRP):
                    </strong>{' '}
                    целевой показатель долголетия — <strong className="text-white">&lt; 0.5 мг/л</strong>.
                  </li>
                  <li>
                    <strong className="text-white">Панель провоспалительных цитокинов:</strong>{' '}
                    интерлейкин-6 (<strong className="text-white">ИЛ-6</strong>), фактор некроза
                    опухоли альфа (<strong className="text-white">ФНО-α</strong>), интерлейкин-1
                    бета (<strong className="text-white">ИЛ-1β</strong>).
                  </li>
                  <li>
                    <strong className="text-white">Индекс омега-3 / омега-6:</strong> измерение
                    состава жирных кислот в мембранах эритроцитов (целевое соотношение{' '}
                    <strong className="text-white">1:3 – 1:4</strong>).
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  ПАНЕЛЬ 03 · КАРДИОРЕСПИРАТОРНЫЙ РЕЗЕРВ
                </span>
                <h3 className="text-lg font-medium text-white mb-3">
                  Сердечно-сосудистая и дыхательная системы
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">Вариабельность сердечного ритма (HRV):</strong>{' '}
                    еженощный мониторинг парасимпатического тонуса (
                    <strong className="text-white">RMSSD</strong>) и индекса восстановления ЦНС.
                  </li>
                  <li>
                    <strong className="text-white">Эндотелиальный возраст сосудов:</strong>{' '}
                    измерение жёсткости сосудистой стенки по скорости распространения пульсовой
                    волны (<strong className="text-white">PWV</strong>).
                  </li>
                  <li>
                    <strong className="text-white">
                      Кардиореспираторная выносливость (VO₂ max):
                    </strong>{' '}
                    эргоспирометрическое тестирование максимального потребления кислорода в условиях
                    высоты 750 м.
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  ПАНЕЛЬ 04 · МЕТАБОЛИЗМ И ЭНДОКРИНОЛОГИЯ
                </span>
                <h3 className="text-lg font-medium text-white mb-3">
                  Метаболическое здоровье и эндокринный баланс
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">Гликемический профиль:</strong> непрерывный
                    мониторинг глюкозы (<strong className="text-white">CGM</strong>), инсулин
                    натощак, индекс инсулинорезистентности{' '}
                    <strong className="text-white">HOMA-IR (цель &lt; 1.0)</strong>.
                  </li>
                  <li>
                    <strong className="text-white">Расширенная липидограмма:</strong>{' '}
                    аполипопротеин B (<strong className="text-white">АпоВ</strong>), липопротеин
                    (а) (<strong className="text-white">ЛП(а)</strong>), индекс ТГ/ЛПВП.
                  </li>
                  <li>
                    <strong className="text-white">Нейроэндокринная панель:</strong> суточная
                    кривая кортизола в слюне (по 4 точкам),{' '}
                    <strong className="text-white">ДГЭА-С</strong>, свободный тестостерон и
                    эстрадиол, полный спектр гормонов щитовидной железы.
                  </li>
                </ul>
              </div>
            </div>

            {/* Therapeutic Correction Protocols */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8">
              <h3 className="text-xl font-medium text-white mb-4">
                Терапевтические протоколы коррекции
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    1. Интервальная митохондриальная тренировка (IHHT)
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Курсы по <strong className="text-white">15 сеансов</strong> каждые полгода с
                    чередованием газовых смесей (<strong className="text-white">10–14% O₂</strong> и{' '}
                    <strong className="text-white">32–36% O₂</strong>) — селективное разрушение
                    старых дефектных митохондрий (митофагия) и рождение новых эффективных органелл.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    2. Холодовое перепрограммирование (−110 °C)
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Стимуляция синтеза белков холодового шока (
                    <strong className="text-white">RBM3</strong>), активация термогенного бурого
                    жира и нейрогенеза.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    3. Нутригеномика и нутрицевтики
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Прицельное закрытие клеточных дефицитов с помощью предшественников NAD+ (
                    <strong className="text-white">NMN / NR</strong>),{' '}
                    <strong className="text-white">спермидина</strong> (индуктор аутофагии),{' '}
                    <strong className="text-white">уролитина А</strong>,{' '}
                    <strong className="text-white">ресвератрола</strong>, а также{' '}
                    <strong className="text-white">глицината и L-треоната магния</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 7: ЦИРКАДНЫЙ ПРОТОКОЛ ЖИЗНИ, ПИТАНИЕ 0-КМ И «ИКИГАЙ»            */}
      {/* ===================================================================== */}
      <section id="circadian" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 07 · СИНХРОНИЗАЦИЯ С СОЛНЦЕМ И НУТРИГЕНОМИКА 0-КМ
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Циркадный протокол дня и культура{' '}
                <em className="font-serif italic text-white/80">«Икигай»</em>
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Жизнь в посёлке «Долголетие» мягко синхронизирована с природным движением солнца и
                биоритмами человека — от солнечного пробуждения на высоте 750 метров до глубокого
                регенеративного сна в экранированной от ЭМП тишине.
              </p>
            </div>

            {/* 9 Circadian Time Slots */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              {CIRCADIAN_SCHEDULE.map((slot) => (
                <div
                  key={slot.time}
                  className="liquid-glass rounded-3xl p-5 hover:scale-105 transition-transform"
                >
                  <div className="text-xs font-medium text-white/60 tabular-nums mb-1">
                    {slot.time}
                  </div>
                  <h3 className="text-base font-medium text-white mb-2">{slot.title}</h3>
                  <p className="text-xs text-white/70 leading-relaxed">{slot.detail}</p>
                </div>
              ))}
            </div>

            {/* Протокол питания «Горная зона долголетия 0-км» */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8">
              <h3 className="text-xl sm:text-2xl font-medium text-white mb-4">
                Протокол питания «Горная зона долголетия 0-км»
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="liquid-glass rounded-2xl p-4">
                  <div className="text-lg font-medium text-white mb-1 tabular-nums">
                    80–85% · Растительный базис
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Свежие дикоросы, лесные и горные ягоды (черника, брусника, облепиха),
                    разноцветная листовая зелень, крестоцветные, цельные злаки и ферментированные
                    продукты для разнообразия микробиома.
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-4">
                  <div className="text-lg font-medium text-white mb-1 tabular-nums">
                    15–20% · Чистый белок и жиры
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Дикая речная форель, локальные козьи и овечьи сыры свободного горного выпаса,
                    орехи, семена и бобовые.
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-4">
                  <div className="text-lg font-medium text-white mb-1 tabular-nums">
                    100% · Водный стандарт
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Некипячёная структурированная родниковая вода слабой минерализации с
                    отрицательным окислительно-восстановительным потенциалом (ОВП).
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-4">
                  <div className="text-lg font-medium text-white mb-1">Абсолютное табу</div>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Полное отсутствие рафинированного сахара, ультрапереработанных промышленных
                    продуктов, гидрогенизированных масел и синтетических консервантов.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 8: ИНЖЕНЕРНАЯ АВТОНОМИЯ И ГИДРАВЛИЧЕСКИЙ РАСЧЁТ МИКРО-ГЭС       */}
      {/* ===================================================================== */}
      <section id="hydro" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 08 · 100% NET-ZERO ENERGY & ГИДРАВЛИКА КУРДЖИПСА
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Инженерная автономия и расчёт{' '}
                <em className="font-serif italic text-white/80">бесплотинной микро-ГЭС</em>
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Посёлок полностью независим от внешних магистральных электросетей, газа и
                углеводородного топлива 365 дней в году. В отличие от классических ГЭС, наша
                станция <strong className="text-white">не строит плотину</strong> и{' '}
                <strong className="text-white">не затапливает пойму</strong>, сохраняя русло,
                водопады и ихтиофауну нетронутыми.
              </p>
            </div>

            {/* Hydraulic Calculation Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
              <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8">
                <h3 className="text-xl font-medium text-white mb-4">
                  Точный гидравлический расчёт деривации на р. Курджипс
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-white/75 leading-relaxed mb-6">
                  <li>
                    <strong className="text-white">Среднегодовой расход реки (Q):</strong> от{' '}
                    <strong className="text-white">2.5 до 5.0 м³/с</strong> (в самую засушливую
                    межень — не менее <strong className="text-white">1.2 м³/с</strong>).
                  </li>
                  <li>
                    <strong className="text-white">
                      Экологический забор через донный водозабор с рыбозащитной решёткой:
                    </strong>{' '}
                    изымается не более 20–25% минимального стока — расчётный рабочий расход через
                    турбины <strong className="text-white">Q_турб = 0.8 м³/с</strong>.
                  </li>
                  <li>
                    <strong className="text-white">Рабочий напор (H):</strong> на участке деривации
                    длиной <strong className="text-white">420 м</strong> по скрытому подземному
                    стеклопластиковому водоводу естественный перепад каньона обеспечивает чистый
                    напор <strong className="text-white">H = 18.5 м</strong>.
                  </li>
                  <li>
                    <strong className="text-white">Резерв и пиковая мощность:</strong>{' '}
                    гарантированная круглогодичная база в сухую межень составляет{' '}
                    <strong className="text-white">~125 кВт</strong>; при среднем расходе и паводках
                    (Q_турб = 1.3 м³/с) станция выдаёт <strong className="text-white">до 200 кВт</strong>.
                    Две модульные турбины по 100 кВт обеспечивают бесперебойное обслуживание.
                  </li>
                </ul>

                <div className="liquid-glass-strong rounded-2xl p-5 text-center">
                  <div className="text-xs uppercase tracking-widest text-white/50 mb-2">
                    ФОРМУЛА ГАРАНТИРОВАННОЙ БАЗОВОЙ МОЩНОСТИ
                  </div>
                  <div className="text-lg sm:text-2xl font-serif italic text-white mb-2 tabular-nums">
                    P = η · ρ · g · Q · H = 0.85 × 1000 × 9.81 × 0.8 × 18.5 ≈ 123.4 кВт
                  </div>
                  <div className="text-[11px] text-white/60">
                    где η = 0.85 (КПД турбины Crossflow / радиально-осевой и генератора), ρ = 1000
                    кг/м³, g = 9.81 м/с²
                  </div>
                </div>
              </div>

              {/* Closed-Loop Balancing */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="liquid-glass rounded-3xl p-6">
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                    ЭНЕРГЕТИЧЕСКИЙ БУФЕР
                  </span>
                  <h4 className="text-base font-medium text-white mb-2">
                    BESS 500 кВт·ч (LiFePO4) + 100 кВт Solar
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Система накопления энергии на литий-железо-фосфатных батареях + 100 кВт крышных
                    фотопанелей + малошумные ветрогенераторы на верхних хребтах сглаживают любые
                    суточные пики потребления до 220 кВт.
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-6">
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                    ТЕПЛОСНАБЖЕНИЕ И РЕКУПЕРАЦИЯ
                  </span>
                  <h4 className="text-base font-medium text-white mb-2">
                    Геотермальные насосы «вода-вода»
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Круглогодичный подогрев инфинити-бассейна, терм и жилых вилл за счёт
                    геотермальных тепловых насосов и рекуперации избыточного тепла от систем
                    охлаждения трансформаторов и генераторов ГЭС.
                  </p>
                </div>

                <div className="liquid-glass rounded-3xl p-6">
                  <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                    ГРАВИТАЦИОННОЕ ВОДОСНАБЖЕНИЕ
                  </span>
                  <h4 className="text-base font-medium text-white mb-2">
                    100% самотёчный каптаж и замкнутый цикл
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Подача родниковой воды без энергозатратных подкачивающих насосных станций и
                    глубокая биологическая очистка стоков по принципу замкнутого цикла.
                  </p>
                </div>
              </div>
            </div>

            {/* Energy Balance Table */}
            <div className="liquid-glass rounded-3xl p-6 overflow-x-auto">
              <h3 className="text-lg font-medium text-white mb-4">
                Сводный энергетический баланс первой очереди (40 юнитов / 50–100 жителей)
              </h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-white/50">
                    <th className="py-3 px-4">Группа потребителей</th>
                    <th className="py-3 px-4 tabular-nums">Средняя нагрузка</th>
                    <th className="py-3 px-4 tabular-nums">Пиковая нагрузка</th>
                    <th className="py-3 px-4">Инженерное решение</th>
                  </tr>
                </thead>
                <tbody className="text-xs sm:text-sm text-white/80">
                  {ENERGY_BALANCE.map((row, idx) => {
                    const isTotal = idx === ENERGY_BALANCE.length - 1;
                    return (
                      <tr
                        key={row.consumer}
                        className={isTotal ? 'font-semibold text-white bg-white/10' : ''}
                      >
                        <td className="py-3.5 px-4">{row.consumer}</td>
                        <td className="py-3.5 px-4 tabular-nums">{row.avgLoad}</td>
                        <td className="py-3.5 px-4 tabular-nums">{row.peakLoad}</td>
                        <td className="py-3.5 px-4 text-white/70">{row.solution}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 9: БЕЗДОЛГОВАЯ ЭКОНОМИКА, TERM SHEET И МОДЕЛЬ ЧЛЕНСТВА          */}
      {/* ===================================================================== */}
      <section id="finance" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 09 · DIRECT EQUITY SYNDICATE & ALL-INCLUSIVE MEMBERSHIP
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Бездолговая экономика,{' '}
                <em className="font-serif italic text-white/80">Term Sheet</em> и модель членства
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Проект «Долголетие» построен на принципиальном отказе от банковских кредитов,
                ипотек, залогов и переплат под грабительские 20–30% годовых.{' '}
                <strong className="text-white">
                  100% капитала вкладывается в реальные материальные активы
                </strong>
                , а не сжигается в выплате процентов банкам.
              </p>
            </div>

            {/* Syndicate Core Numbers & 3 Tranches */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
              <div className="lg:col-span-6 liquid-glass rounded-3xl p-6 sm:p-8">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  ЗАКРЫТЫЙ СИНДИКАТ 12 СООСНОВАТЕЛЕЙ (DIRECT EQUITY)
                </span>
                <div className="grid grid-cols-2 gap-4 my-4">
                  <div className="liquid-glass-strong rounded-2xl p-4">
                    <div className="text-xs text-white/50">Паевой взнос 1 участника</div>
                    <div className="text-2xl sm:text-3xl font-medium text-white tabular-nums mt-1">
                      $1 800 000
                    </div>
                  </div>
                  <div className="liquid-glass-strong rounded-2xl p-4">
                    <div className="text-xs text-white/50">Совокупный стартовый пул</div>
                    <div className="text-2xl sm:text-3xl font-medium text-white tabular-nums mt-1">
                      $21 600 000
                    </div>
                  </div>
                </div>

                <h4 className="text-sm font-medium text-white mt-6 mb-3">
                  График внесения пая (3 транша под контрольные вехи):
                </h4>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">Этап 1 (40% от взноса):</strong> 5% на
                    эскроу-счёт при подписании Soft Commitment + 35% первый транш после регистрации
                    ЗПК (выкуп/оформление земли, георадарные и гидрологические изыскания).
                  </li>
                  <li>
                    <strong className="text-white">Этап 2 (35% от взноса):</strong> по завершении
                    монтажа и готовности деривационной микро-ГЭС.
                  </li>
                  <li>
                    <strong className="text-white">Этап 3 (25% от взноса):</strong> при передаче
                    готовой резиденции сооснователя.
                  </li>
                </ul>
              </div>

              {/* CAPEX ~$22.0M Breakdown */}
              <div className="lg:col-span-6 liquid-glass rounded-3xl p-6 sm:p-8">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  СТРУКТУРА КАПИТАЛЬНЫХ ЗАТРАТ ПЕРВОЙ ОЧЕРЕДИ (CAPEX ~$22.0M)
                </span>
                <h3 className="text-xl font-medium text-white mb-4">
                  100% прозрачное распределение инвестиционного пула
                </h3>
                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-white">Жилой фонд (40 юнитов):</strong> 14 Cascade
                      Villas, 20 Valley Studios, 6 Sky Capsules
                    </span>
                    <span className="font-medium text-white tabular-nums shrink-0">~$8.0M</span>
                  </div>
                  <div className="liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-white">Скальный научно-велнес центр:</strong>{' '}
                      инфинити-бассейн, термы, лаборатория эпигенетики, HBOT, IHHT, крио
                    </span>
                    <span className="font-medium text-white tabular-nums shrink-0">~$4.8M</span>
                  </div>
                  <div className="liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-white">Энергетика и автономия:</strong> деривационная
                      микро-ГЭС, BESS, каптаж родников, закрытые очистные, сети
                    </span>
                    <span className="font-medium text-white tabular-nums shrink-0">~$4.5M</span>
                  </div>
                  <div className="liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-white">Дорожная инфраструктура:</strong> скрытый
                      скальный тоннель, эстакадный серпантин, площадка санавиации
                    </span>
                    <span className="font-medium text-white tabular-nums shrink-0">~$3.2M</span>
                  </div>
                  <div className="liquid-glass rounded-2xl p-3.5 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-white">Агрокомплекс и благоустройство:</strong>{' '}
                      купольные теплицы, пермакультурные террасы, сеть терренкуров
                    </span>
                    <span className="font-medium text-white tabular-nums shrink-0">~$1.5M</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5 Privileges of Each of the 12 Co-Founders */}
            <div className="mb-10">
              <h3 className="text-xl sm:text-2xl font-medium text-white mb-4">
                Что получает каждый из 12 сооснователей (Права по Term Sheet)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">ПРАВО 01</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Флагманская вилла пожизненно
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Бессрочное и безвозмездное право пользования двухэтажной Cascade Villa (125 м² +
                    40 м² терраса) с прямым правом наследования членами семьи без согласия собрания.
                  </p>
                </div>
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">ПРАВО 02</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    1/12 голоса (8.33%) и доля в фонде
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Юридическое совладение неделимым фондом ЗПК «Долголетие» (земля 12–15 га, ГЭС,
                    скальный велнес-центр, агропарк и инженерные сети).
                  </p>
                </div>
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">ПРАВО 03</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    $0 коммунальных платежей
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    100% бесплатное пожизненное обеспечение электроэнергией микро-ГЭС, родниковой
                    водой и базовым сервисом территории.
                  </p>
                </div>
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">ПРАВО 04</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Пожизненный медицинский All-Inclusive
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Бесплатное участие сооснователя и супруга/супруги во всех срезах биомаркеров,
                    курсах IHHT, криотерапии, барокамерах и питании 0-км.
                  </p>
                </div>
                <div className="liquid-glass-strong rounded-3xl p-5">
                  <div className="text-xs text-white/50 mb-1 tabular-nums">ПРАВО 05</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Дивиденды $175k–$220k / год (10–12%)
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    70% чистой операционной прибыли (NOI) от сдачи остальных 28 резиденций и
                    велнес-программ с выходом на выплаты с 22-го месяца проекта.
                  </p>
                </div>
              </div>
            </div>

            {/* All-Inclusive Longevity Membership Table */}
            <div className="liquid-glass rounded-3xl p-6 overflow-x-auto mb-8">
              <h3 className="text-lg font-medium text-white mb-2">
                Программа долгосрочного резидентства (All-Inclusive Longevity Membership)
              </h3>
              <p className="text-xs text-white/65 mb-4">
                Для 28 гостевых и арендных юнитов действует модель 100% долгосрочной подписки на
                жизнь (6 или 12 месяцев) — включая проживание, органическое питание от
                шеф-нутрициолога, безлимитный доступ к термам, чекапы биовозраста и курсы IHHT /
                крио / HBOT.
              </p>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-white/50">
                    <th className="py-3 px-4">Категория резиденции</th>
                    <th className="py-3 px-4">Количество юнитов</th>
                    <th className="py-3 px-4 tabular-nums">Площадь</th>
                    <th className="py-3 px-4">Контракт членства</th>
                    <th className="py-3 px-4 tabular-nums">Стоимость (All-Inclusive)</th>
                  </tr>
                </thead>
                <tbody className="text-xs sm:text-sm text-white/80">
                  {MEMBERSHIP_TIERS.map((tier) => (
                    <tr key={tier.category}>
                      <td className="py-3.5 px-4 font-medium text-white">{tier.category}</td>
                      <td className="py-3.5 px-4">{tier.units}</td>
                      <td className="py-3.5 px-4 tabular-nums">{tier.area}</td>
                      <td className="py-3.5 px-4">{tier.contract}</td>
                      <td className="py-3.5 px-4 font-medium text-white tabular-nums">
                        {tier.price}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Operating Economics Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs text-white/50">Валовый годовой доход (ARR, 90%)</div>
                <div className="text-2xl font-medium text-white tabular-nums mt-1">~$4.8M / год</div>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs text-white/50">Операционные расходы (OPEX)</div>
                <div className="text-2xl font-medium text-white tabular-nums mt-1">~$1.8M / год</div>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs text-white/50">Чистый операционный доход (NOI)</div>
                <div className="text-2xl font-medium text-white tabular-nums mt-1">~$3.0M / год</div>
              </div>
              <div className="liquid-glass rounded-2xl p-4">
                <div className="text-xs text-white/50">Возврат капитала (Payback)</div>
                <div className="text-2xl font-medium text-white tabular-nums mt-1">6.5 – 8 лет</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 10: ЮРИДИЧЕСКАЯ КРЕПОСТЬ — УСТАВ ЗПК «ДОЛГОЛЕТИЕ» И ЭТИЧЕСКИЙ СОВЕТ */}
      {/* ===================================================================== */}
      <section id="charter" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 10 · ЗАЩИТА АКТИВОВ И ЦЕННОСТНЫЙ ФИЛЬТР СООБЩЕСТВА
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Юридическая крепость: Устав{' '}
                <em className="font-serif italic text-white/80">ЗПК «Долголетие»</em> и Этический
                совет
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Чтобы посёлок никогда не превратился в обычный коммерческий ЖК, не подвергся
                рейдерству, дроблению или спекулятивной перепродаже, он оформляется в форме{' '}
                <strong className="text-white">
                  Закрытого Потребительского Кооператива «Долголетие» (ЗПК «Долголетие»)
                </strong>{' '}
                в соответствии с Законом РФ «О потребительской кооперации» и Гражданским кодексом РФ.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  01 · НЕДЕЛИМЫЙ ФОНД КООПЕРАТИВА
                </span>
                <h3 className="text-xl font-medium text-white mb-3">
                  Абсолютная защита инфраструктуры
                </h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-4">
                  В Неделимый фонд Кооператива бессрочно передаются все земельные участки в бассейне
                  реки Курджипс, сооружения и турбины микро-ГЭС, каптажи родников, закрытые
                  очистные, здание скального велнес-центра и дорожно-тоннельная сеть.
                </p>
                <div className="liquid-glass-strong rounded-2xl p-4 text-xs text-white/90 leading-relaxed">
                  Имущество неделимого фонда юридически невозможно разделить между пайщиками,
                  продать на сторону, передать в залог, арестовать по личным долгам любого из
                  участников или выделить в натуре при выходе из кооператива.
                </div>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  02 · КОЛЛЕГИАЛЬНОЕ УПРАВЛЕНИЕ
                </span>
                <h3 className="text-xl font-medium text-white mb-3">
                  Принцип «Один пайщик — один голос»
                </h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                  Все стратегические решения в кооперативе принимаются коллегиально по принципу{' '}
                  <strong className="text-white">«1 пайщик = 1 голос»</strong> независимо от размера
                  взноса. Это полностью исключает узурпацию власти одним участником, защищает
                  долгосрочную научную миссию кластера и сохраняет атмосферу партнёрства и уважения.
                </p>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                  03 · ЭТИЧЕСКИЙ СОВЕТ (ПОРОГ ≥ 75%)
                </span>
                <h3 className="text-xl font-medium text-white mb-3">
                  Закрытый фильтр сообщества
                </h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-3">
                  Избираемый на 3 года Этический совет блокирует выход резиденций на открытый рынок
                  и коммерческую субаренду. Новый резидент принимается только после:
                </p>
                <ol className="space-y-1.5 text-xs text-white/75 list-decimal list-inside">
                  <li>Личного собеседования на совпадение ценностей (тишина, ненасилие);</li>
                  <li>Первичного медико-биологического анкетирования;</li>
                  <li>Подписания Декларации и Кодекса резидента (Zero Waste, запрет ДВС);</li>
                  <li>Голосования Этического совета с одобрением не менее 75% голосов.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 11: ОТБОР 12 СООСНОВАТЕЛЕЙ И 3-ДНЕВНЫЙ ТЕСТ-РЕТРИТ В МЕЗМАЕ      */}
      {/* ===================================================================== */}
      <section id="retreat" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 11 · АРХИТЕКТОРЫ НОВОЙ СРЕДЫ ОБИТАНИЯ
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Отбор 12 сооснователей и программа{' '}
                <em className="font-serif italic text-white/80">3-дневного тест-ретрита</em> в
                Мезмае
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Мы собираем не пассивных рантье, а созидателей, чьи компетенции и взгляды на жизнь
                взаимно усиливают сообщество на следующие 30–40 лет активной жизни.
              </p>
            </div>

            {/* Competency Balance & 5-Step Funnel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
              <div className="liquid-glass rounded-3xl p-6">
                <h3 className="text-lg font-medium text-white mb-4">
                  Баланс компетенций в ядре из 12 сооснователей
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-white/75">
                  <li>
                    <strong className="text-white">
                      1. Биотехнологии и доказательная медицина (2–3 места):
                    </strong>{' '}
                    эксперты в геронтологии, клеточной биологии, превентивной медицине и
                    фармакологии.
                  </li>
                  <li>
                    <strong className="text-white">
                      2. IT, автоматизация и автономная энергетика (2–3 места):
                    </strong>{' '}
                    основатели технологических компаний, инженеры Smart Grid и альтернативной
                    генерации.
                  </li>
                  <li>
                    <strong className="text-white">
                      3. Биоклиматическая архитектура и пермакультура (2 места):
                    </strong>{' '}
                    практики устойчивого ландшафтного проектирования, органического земледелия и
                    экологии.
                  </li>
                  <li>
                    <strong className="text-white">
                      4. Наука, образование, философия и культура (2–3 места):
                    </strong>{' '}
                    мыслители, исследователи и меценаты, задающие интеллектуальную повестку
                    кластера.
                  </li>
                  <li>
                    <strong className="text-white">
                      5. Предприниматели-стратеги широкого профиля (2 места):
                    </strong>{' '}
                    лидеры, умеющие выстраивать сложные долгосрочные системы.
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <h3 className="text-lg font-medium text-white mb-4">
                  Воронка вступления в синдикат (5 шагов)
                </h3>
                <ol className="space-y-3 text-xs sm:text-sm text-white/75">
                  <li>
                    <strong className="text-white">Шаг 1 · Закрытая заявка:</strong> рекомендация от
                    одного из инициаторов + личное видео-эссе на тему: «Зачем мне Мезмай и что я
                    хочу создать в следующие 30 лет здоровой жизни?»
                  </li>
                  <li>
                    <strong className="text-white">
                      Шаг 2 · Финансовая и репутационная чистота:
                    </strong>{' '}
                    подтверждение свободного личного капитала от $1.8M без заёмных средств и
                    залогов, прохождение комплаенса.
                  </li>
                  <li>
                    <strong className="text-white">
                      Шаг 3 · Трёхдневный выездной тест-ретрит в Мезмае:
                    </strong>{' '}
                    очное погружение в природу и проверка психологической совместимости группы.
                  </li>
                  <li>
                    <strong className="text-white">Шаг 4 · Голосование Этического совета:</strong>{' '}
                    утверждение кандидата при поддержке ≥ 75% действующих пайщиков.
                  </li>
                  <li>
                    <strong className="text-white">
                      Шаг 5 · Подписание Term Sheet и бронь виллы:
                    </strong>{' '}
                    выбор конкретного пятна застройки Cascade Villa вдоль Курджипса.
                  </li>
                </ol>
              </div>
            </div>

            {/* 3-Day Retreat Program */}
            <h3 className="text-2xl font-medium text-white mb-5">
              Программа 3-дневного тест-ретрита в Мезмае
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                  ДЕНЬ 01 · ДЕКОМПРЕССИЯ
                </span>
                <h4 className="text-lg font-medium text-white mb-4">
                  Сенсорная декомпрессия и круг у костра
                </h4>
                <ul className="space-y-3 text-xs text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">14:00 – 16:00 | Прибытие и трансфер:</strong>{' '}
                    встреча в аэропорту Сочи / Минеральных Вод или на ст. Горячий Ключ; подъём по
                    горному коридору Апшеронского района в Мезмай.
                  </li>
                  <li>
                    <strong className="text-white">16:00 – 17:30 | Цифровой детокс:</strong>{' '}
                    размещение в приватных горных шале, добровольная сдача смартфонов в сейф
                    («Режим тишины»).
                  </li>
                  <li>
                    <strong className="text-white">18:00 – 19:30 | Ужин чистых вкусов:</strong>{' '}
                    печёные горные корнеплоды, дикая речная форель, молодой козий сыр из местных
                    хозяйств.
                  </li>
                  <li>
                    <strong className="text-white">
                      20:00 – 22:00 | Вечерний костёр без статусов:
                    </strong>{' '}
                    чайная церемония на высокогорных эндемиках (чабрец, душица, дикая мята) и
                    искренний разговор о ценностях, здоровье и смыслах на следующие 30–40 лет.
                  </li>
                </ul>
              </div>

              <div className="liquid-glass-strong rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                  ДЕНЬ 02 · ПОЛЕВОЙ АУДИТ
                </span>
                <h4 className="text-lg font-medium text-white mb-4">
                  Энергия Курджипса и полевой аудит земли
                </h4>
                <ul className="space-y-3 text-xs text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">07:30 – 08:30 | Живая вода:</strong> прогулка
                    босиком по росе, гимнастика цигун, дегустация воды из скального карстового
                    источника.
                  </li>
                  <li>
                    <strong className="text-white">09:00 – 13:00 | Полевая экспедиция:</strong>{' '}
                    Точка 1 (Створ микро-ГЭС, перепад 18 м); Точка 2 (Вторая надпойменная терраса —
                    каждый кандидат встаёт на террасу своей будущей Cascade Villa); Точка 3
                    (Водопад Исиченко — полевой замер отрицательных аэроионов ионометром).
                  </li>
                  <li>
                    <strong className="text-white">
                      15:30 – 18:00 | Орлиная полка / Скала Ленина:
                    </strong>{' '}
                    инспекция точки посадки консольного велнес-центра и 30 минут коллективной
                    медитации.
                  </li>
                  <li>
                    <strong className="text-white">19:00 – 22:00 | Банный протокол:</strong> парение
                    на пихтовых вениках, погружение в ледяную проточную купель Курджипса и соляная
                    комната.
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <span className="text-xs uppercase tracking-widest text-white/50 block mb-1">
                  ДЕНЬ 03 · КОНСЕНСУС
                </span>
                <h4 className="text-lg font-medium text-white mb-4">
                  Правовой консенсус и фиксация участия
                </h4>
                <ul className="space-y-3 text-xs text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">08:30 – 09:30 | Завтрак долгожителей:</strong>{' '}
                    дикие горные ягоды, орехи, ферментированные каши, горный мёд.
                  </li>
                  <li>
                    <strong className="text-white">10:00 – 12:30 | Круг сооснователей:</strong>{' '}
                    детальный разбор финансовой модели, Устава ЗПК «Долголетие», статьи о неделимом
                    фонде и выбор персональных участков под виллы на карте Мезмая.
                  </li>
                  <li>
                    <strong className="text-white">
                      13:00 – 14:00 | Подписание Soft Term Sheet:
                    </strong>{' '}
                    заключительный обед и подписание меморандума о намерениях участниками,
                    прошедшими ценностный фильтр.
                  </li>
                  <li>
                    <strong className="text-white">15:00 | Обратный трансфер.</strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 12: ЗЕМЕЛЬНЫЙ АУДИТ, ГРАФИК НУЛЕВОГО ЦИКЛА И ДОРОЖНАЯ КАРТА     */}
      {/* ===================================================================== */}
      <section id="roadmap" className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 12 · КАДАСТР 12–15 ГА, СОГЛАСОВАНИЯ И ДОРОЖНАЯ КАРТА (МЕСЯЦЫ 1–33+)
              </span>
              <h2 className="text-3xl sm:text-5xl tracking-tight text-white leading-tight mb-4">
                Земельный аудит, график нулевого цикла и{' '}
                <em className="font-serif italic text-white/80">дорожная карта</em>
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Полная инженерно-правовая программа освоения земельного массива 12–15 га со 100%
                сохранением реликтовых вековых деревьев кавказской пихты, бука и ягодного тиса.
              </p>
            </div>

            {/* Land Due Diligence & Approvals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              <div className="liquid-glass rounded-3xl p-6">
                <h3 className="text-lg font-medium text-white mb-3">
                  Кадастровые параметры земельного массива (12–15 га)
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">8–10 га:</strong> вторая надпойменная терраса под
                    жилой квартал (Cascade Villas и Valley Studios).
                  </li>
                  <li>
                    <strong className="text-white">2–3 га:</strong> юго-восточный скальный уступ под
                    консольный велнес-центр.
                  </li>
                  <li>
                    <strong className="text-white">2–3 га:</strong> прибрежная полоса каньона под
                    деривационный тракт микро-ГЭС и парковые тропы.
                  </li>
                  <li>
                    <strong className="text-white">Категории земель и коды ВРИ:</strong> земли
                    населённых пунктов (п. Мезмай) или земли рекреации с ВРИ «Санаторная
                    деятельность» (код 9.2.1), «Отдых (рекреация)» (код 5.0) и «Малоэтажная жилая
                    застройка» (код 2.1.1).
                  </li>
                  <li>
                    <strong className="text-white">Водоохранный регламент Курджипса:</strong>{' '}
                    водоохранная зона (100 м) и прибрежная защитная полоса (50 м) сохраняются в
                    первозданном природном виде под деревянные настилы и терренкуры; все капитальные
                    жилые здания вынесены строго за 100-метровую линию.
                  </li>
                </ul>
              </div>

              <div className="liquid-glass rounded-3xl p-6">
                <h3 className="text-lg font-medium text-white mb-3">
                  Государственные согласования и полевая геодезия
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                  <li>
                    <strong className="text-white">
                      1. Администрация Апшеронского района (30 дней):
                    </strong>{' '}
                    предварительное согласование предоставления участков и приведение ВРИ.
                  </li>
                  <li>
                    <strong className="text-white">
                      2. Кубанское бассейновое водное управление — БВУ (45 дней):
                    </strong>{' '}
                    Решение о предоставлении водного объекта в пользование для бесплотинной
                    гидроэнергетики без изъятия руслового стока.
                  </li>
                  <li>
                    <strong className="text-white">
                      3. Министерство природных ресурсов Краснодарского края (30 дней):
                    </strong>{' '}
                    согласование подземного водовода (420 м) и ОВОС.
                  </li>
                  <li>
                    <strong className="text-white">4. Росреестр (14 дней):</strong> постановка
                    массива на кадастровый учёт (проверка наложения границ с лесным фондом).
                  </li>
                  <li>
                    <strong className="text-white">5. Полевая геодезическая группа:</strong>{' '}
                    топосъёмка М 1:500 с горизонталями через 0.5 м и подеревной фиксацией (100%
                    сохранение вековых пихт, бука и тиса); георадарное профилирование карста до 25
                    м; суточные замеры Курджипса ультразвуковым расходомером.
                  </li>
                </ul>
              </div>
            </div>

            {/* Zero-Cycle Schedule (Months 1-10) */}
            <div className="mb-10">
              <h3 className="text-xl font-medium text-white mb-4">
                График строительных работ нулевого цикла в Мезмае (Месяцы 1–10)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="liquid-glass rounded-2xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">МЕСЯЦЫ 1–2</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Георадар и гидрогеология
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Глубинное сканирование известняков на отсутствие скрытых карстовых каверн под
                    фундаментами + лабораторный анализ химического и изотопного состава родников.
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">МЕСЯЦЫ 3–4</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Защита склонов и эко-плацдарм
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Монтаж нагорных перехватывающих канав и биоматов; укрепление подъезда со стороны
                    Нижегородской без вырубки деревьев; герметичный стройгородок со 100% вывозом
                    отходов.
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">МЕСЯЦЫ 5–7</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Деривационный гидроузел ГЭС
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Установка донного водозабора с рыбозащитной решёткой; бестраншейная прокладка
                    подземного стеклопластикового водовода (420 м); монтаж двух турбин по 100 кВт.
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">МЕСЯЦЫ 8–10</div>
                  <h4 className="text-sm font-medium text-white mb-2">
                    Скальные фундаменты и сети
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Буронабивные сваи с анкеровкой в коренной известняк под виллы; натяжение
                    15-метровых преднапряжённых скальных анкеров под консольный велнес-центр;
                    подземные гильзы сетей.
                  </p>
                </div>
              </div>
            </div>

            {/* Strategic Roadmap (Phases 1-4) */}
            <div>
              <h3 className="text-xl font-medium text-white mb-4">
                Полная стратегическая дорожная карта запуска (Месяцы 1–33+)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="liquid-glass-strong rounded-3xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">
                    ФАЗА 1 · МЕСЯЦЫ 1–6
                  </div>
                  <h4 className="text-base font-medium text-white mb-2">
                    Изыскания, право и аудит
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Замеры микроклимата, радиационного фона, воды и воздуха; регистрация ЗПК
                    «Долголетие», закрытие пула 12 сооснователей, кадастр и согласования
                    БВУ/Минприроды.
                  </p>
                </div>
                <div className="liquid-glass-strong rounded-3xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">
                    ФАЗА 2 · МЕСЯЦЫ 7–18
                  </div>
                  <h4 className="text-base font-medium text-white mb-2">
                    Инфраструктурный базис
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Прокладка подъездного тоннеля и периметрального паркинга, площадка санавиации,
                    ввод в строй бесплотинной микро-ГЭС (125–200 кВт), накопителя BESS и
                    гравитационных водоводов.
                  </p>
                </div>
                <div className="liquid-glass-strong rounded-3xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">
                    ФАЗА 3 · МЕСЯЦЫ 19–32
                  </div>
                  <h4 className="text-base font-medium text-white mb-2">
                    Девелопмент первой очереди
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Возведение скального научно-велнес центра с инфинити-бассейном, строительство 40
                    биоклиматических резиденций (Cascade Villas, Valley Studios, Sky Capsules),
                    запуск теплиц и терренкуров.
                  </p>
                </div>
                <div className="liquid-glass-strong rounded-3xl p-5">
                  <div className="text-xs text-white/50 tabular-nums mb-1">
                    ФАЗА 4 · МЕСЯЦЫ 33+ (АРЕНДА С 22-ГО МЕС.)
                  </div>
                  <h4 className="text-base font-medium text-white mb-2">
                    Заселение и научная когорта
                  </h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Вход резидентов, выход на дивидендные выплаты сооснователям, начало
                    клинического мониторинга биомаркеров для мировых публикаций в Nature Aging и
                    Cell.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ARCHITECTURAL GALLERY & PROJECT SOURCE DOCUMENTS ARCHIVE              */}
      {/* ===================================================================== */}
      <section className="relative z-10 px-4 sm:px-8 lg:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="mb-8">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                ВИЗУАЛЬНЫЙ АРХИВ И ДОКУМЕНТАЦИЯ КЛАСТЕРА
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium text-white">
                Архитектурная фотогалерея и база документов{' '}
                <em className="font-serif italic text-white/80">ЗПК «Долголетие»</em>
              </h2>
            </div>

            {/* Photo Gallery Grid — Main Canyon Photo Featured Large */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              {[
                {
                  src: GALLERY_PHOTOS.canyonRiver,
                  title: 'Главная панорама: Каньон реки Курджипс и биофильные террасы (750 м)',
                  featured: true,
                },
                {
                  src: GALLERY_PHOTOS.cantileverWellness,
                  title: 'Консольный скальный велнес-центр на высоте 750 м',
                },
                {
                  src: GALLERY_PHOTOS.thermalSteamCascade,
                  title: 'Термальный СПА-каньон и эффект Ленарда',
                },
                {
                  src: GALLERY_PHOTOS.amphitheaterBridge,
                  title: 'Подвесные мосты и амфитеатр сообщества',
                },
                {
                  src: GALLERY_PHOTOS.villaInteriorLiving,
                  title: 'Интерьер Cascade Villa — второй свет и панорама на скалы',
                },
                {
                  src: GALLERY_PHOTOS.villaInteriorDining,
                  title: 'Органическая столовая зона с панорамой на пихтовый лес',
                },
                {
                  src: GALLERY_PHOTOS.roundWindowLounge,
                  title: 'Камерный лаунж с круглым панорамным окном на реликтовый лес',
                },
                {
                  src: GALLERY_PHOTOS.vaultedFireplaceHall,
                  title: 'Каминный зал из мезмайского известняка и кавказского бука',
                },
                {
                  src: GALLERY_PHOTOS.waterfrontPromenade,
                  title: 'Терренкуры и спуск к горной воде Курджипса',
                },
              ].map((img) => (
                <div
                  key={img.src}
                  onClick={() => setLightboxImage({ src: img.src, title: img.title })}
                  className={`${
                    img.featured ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                  } liquid-glass rounded-3xl p-2.5 cursor-pointer hover:scale-[1.02] transition-transform group flex flex-col justify-between`}
                >
                  <img
                    src={img.src}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className={`w-full ${
                      img.featured ? 'h-80 sm:h-[420px] lg:h-[460px]' : 'h-52 sm:h-56'
                    } object-cover object-center rounded-2xl group-hover:brightness-110 transition-all`}
                  />
                  <div className="px-2 pt-2.5 pb-1 flex items-center justify-between gap-2 text-xs text-white/80">
                    <span className="truncate font-medium">{img.title}</span>
                    <span className="text-[11px] text-white/50 shrink-0">Увеличить</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Project Documents List */}
            <h3 className="text-lg font-medium text-white mb-4">
              Исходные файлы и регламенты проекта (нажмите для просмотра резюме документа)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {PROJECT_DOCUMENTS.map((doc) => (
                <button
                  key={doc.file}
                  onClick={() => setSelectedDoc(doc)}
                  className="liquid-glass rounded-2xl p-4 text-left hover:scale-105 transition-transform flex flex-col justify-between"
                >
                  <div>
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center mb-2.5">
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="text-xs font-medium text-white mb-1">{doc.title}</div>
                    <div className="text-[10px] text-white/50 truncate">{doc.file}</div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-white/70 mt-3">
                    <span>Открыть</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BLOCK 13: ФУТЕР И ФОРМА ЗАКРЫТОЙ ЗАЯВКИ (CTA)                         */}
      {/* ===================================================================== */}
      <section id="application" className="relative z-10 px-4 sm:px-8 lg:px-12 pt-8 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="liquid-glass-strong rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs uppercase tracking-widest text-white/50 block mb-2">
                БЛОК 13 · ЗАКРЫТАЯ ЗАЯВКА В ЭТИЧЕСКИЙ СОВЕТ ЗПК «ДОЛГОЛЕТИЕ»
              </span>
              <h2 className="text-2xl sm:text-4xl tracking-tight text-white leading-tight mb-3">
                Готовы сменить токсичную гонку мегаполиса на{' '}
                <em className="font-serif italic text-white/80">управляемое долголетие</em> на
                высоте 750 метров?
              </h2>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Оставьте заявку на вступление в закрытый синдикат 12 сооснователей, программу
                долгосрочного резидентства All-Inclusive или участие в ближайшем 3-дневном
                тест-ретрите в Мезмае.
              </p>
            </div>

            {formSubmitted ? (
              <div className="liquid-glass rounded-3xl p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">
                  Заявка передана в Этический совет ЗПК «Долголетие»
                </h3>
                <p className="text-xs sm:text-sm text-white/75 max-w-lg mx-auto leading-relaxed mb-6">
                  Благодарим вас, <strong className="text-white">{applicantName}</strong>. Ваш
                  выбранный формат участия (<em>{participationFormat}</em>) и персональное эссе
                  зарегистрированы. Координатор синдиката свяжется с вами для согласования дат
                  3-дневного тест-ретрита в Мезмае.
                </p>
                <button
                  onClick={() => {
                    setFormSubmitted(false);
                    setApplicantName('');
                    setEssay('');
                    setContactInfo('');
                  }}
                  className="liquid-glass rounded-full px-6 py-2.5 text-xs text-white/80 hover:scale-105 transition-transform"
                >
                  Отправить ещё одну заявку
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs text-white/70 mb-2">
                    1. Ваше имя и сфера созидания / экспертизы
                  </label>
                  <input
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Например: Александр Волков, биотехнологии и превентивная медицина"
                    className="w-full liquid-glass rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:bg-white/10"
                  />
                </div>

                <div>
                  <label className="block text-xs text-white/70 mb-2">2. Формат участия</label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      'Сооснователь синдиката (12 мест, Cascade Villa, прямой взнос без кредитов)',
                      'Резидент программы All-Inclusive Longevity Membership (6 или 12 месяцев)',
                      'Научный партнёр / исследователь в области биогеронтологии',
                    ].map((option) => (
                      <button
                        type="button"
                        key={option}
                        onClick={() => setParticipationFormat(option)}
                        className={`${
                          participationFormat === option
                            ? 'liquid-glass-strong bg-white/15'
                            : 'liquid-glass'
                        } rounded-2xl p-3.5 text-left text-xs sm:text-sm text-white flex items-center justify-between hover:scale-[1.01] transition-transform`}
                      >
                        <span>{option}</span>
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            participationFormat === option ? 'bg-white text-black' : 'bg-white/15'
                          }`}
                        >
                          {participationFormat === option && <Check className="w-2.5 h-2.5" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/70 mb-2">
                    3. Краткое эссе: «Зачем вам Мезмай и чем бы вы хотели наполнить следующие 30 лет
                    активной жизни?»
                  </label>
                  <textarea
                    rows={4}
                    value={essay}
                    onChange={(e) => setEssay(e.target.value)}
                    placeholder="Опишите ваши ценности, научные или созидательные задачи и ожидания от среды долголетия..."
                    className="w-full liquid-glass rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:bg-white/10"
                  />
                </div>

                <div>
                  <label className="block text-xs text-white/70 mb-2">
                    4. Контакт для связи (Telegram / Email / Телефон)
                  </label>
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="@username / email@domain.com / +7 (___) ___-__-__"
                    className="w-full liquid-glass rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:bg-white/10"
                  />
                </div>

                {formError && (
                  <div className="text-xs text-white/90 bg-white/10 rounded-xl px-4 py-2.5">
                    {formError}
                  </div>
                )}

                <div className="pt-2 flex justify-center">
                  <button
                    type="submit"
                    className="liquid-glass-strong rounded-full pl-4 pr-7 py-3.5 text-sm font-medium text-white flex items-center gap-3 hover:scale-105 active:scale-95 transition-transform"
                  >
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                      <ArrowRight className="w-4 h-4 text-white" />
                    </span>
                    <span>Отправить заявку на рассмотрение Этическому совету</span>
                  </button>
                </div>
              </form>
            )}

            {/* Quiet Footer */}
            <footer className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
              <div className="flex items-center gap-2.5">
                <BrandMark size={24} />
                <span>
                  ДОЛГОЛЕТИЕ · Longevity Mountain Oasis · Мезмай 750 м · ЗПК «Долголетие»
                </span>
              </div>
              <div>100% Net-Zero · $0 кредитов · Неделимый фонд</div>
            </footer>
          </div>
        </div>
      </section>
    </div>
  );
}
