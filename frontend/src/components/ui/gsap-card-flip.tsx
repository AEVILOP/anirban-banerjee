// Built after Hyperiux Vault GSAP Flip Card, optimized for zero-lag Project Dossier showcase
"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ArrowUpRight, Film } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";

if (typeof window !== "undefined") {
  gsap.registerPlugin(Flip);
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false;
}

function subscribeToReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQueryList.addEventListener("change", callback);
  return () => mediaQueryList.removeEventListener("change", callback);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    () => false
  );
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;

function isVideoAsset(url?: string, explicitType?: "auto" | "image" | "video") {
  if (!url) return false;
  if (explicitType === "video") return true;
  if (explicitType === "image") return false;
  return VIDEO_EXT_RE.test(url);
}

export interface GsapFlipCardItem {
  id?: string | number;
  serial?: string;
  image?: string;
  mediaType?: "auto" | "image" | "video";
  alt?: string;
  title?: string;
  meta?: string;
  caption?: string;
  highlights?: string[];
  stack?: string[];
  architecture?: Array<{ label: string; detail: string }>;
  liveUrl?: string;
  githubUrl?: string;
  onOpenDetails?: () => void;
}

export interface GsapFlipCardProps {
  items?: GsapFlipCardItem[];
  title?: string;
  meta?: string;
  description?: string;
  backgroundColor?: string;
  textColor?: string;
  mutedColor?: string;
  rounded?: number;
  thumbWidth?: number;
  thumbHeight?: number;
  thumbGap?: number;
  heroWidth?: number;
  heroHeight?: number;
  duration?: number;
  ease?: string;
  stackOffsetX?: number;
  stackOffsetY?: number;
  stackRotation?: number;
  showCounter?: boolean;
  defaultOpened?: boolean;
  dismissible?: boolean;
  onClose?: () => void;
  className?: string;
}

function MediaSurface({
  item,
  isHero,
  serialLabel,
}: {
  item: GsapFlipCardItem;
  isHero: boolean;
  serialLabel: string;
}) {
  const url = (item.image || "").trim();
  const isVideo = isVideoAsset(url, item.mediaType);

  if (url && isVideo) {
    return (
      <video
        src={url}
        autoPlay={isHero}
        loop
        muted
        playsInline
        preload="metadata"
        controls={isHero}
        className="h-full w-full object-cover rounded-[inherit]"
      />
    );
  }

  if (url) {
    return (
      <img
        src={url}
        alt={item.alt ?? item.title ?? ""}
        draggable={false}
        loading={isHero ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover rounded-[inherit]"
      />
    );
  }

  // Fallback project specimen surface when no video/image URL has been added in Admin yet
  return (
    <div
      className="flex h-full w-full flex-col justify-between bg-[#F2F4ED] text-[#171916] select-none"
      style={{
        padding: isHero ? "clamp(1.25rem, 2.5vw, 2.25rem)" : "0.65rem",
        backgroundImage:
          "linear-gradient(to right, rgba(23,25,22,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,25,22,0.045) 1px, transparent 1px)",
        backgroundSize: isHero ? "28px 28px" : "16px 16px",
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#171916]/15 pb-2">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#62665F]">
          {serialLabel}
        </span>
        {isHero && (
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#171916]/20 bg-[#F9FAF6] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#62665F]">
            <Film className="h-3 w-3" aria-hidden="true" />
            <span>Media Slot Ready</span>
          </span>
        )}
      </div>

      {isHero ? (
        <div className="my-auto flex flex-col gap-4 py-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#2457A6]">
            {item.meta || "Project Architecture"}
          </p>
          <h3 className="m-0 font-serif text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.02] tracking-tight text-[#171916]">
            {item.title}
          </h3>
          {item.architecture && item.architecture.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {item.architecture.slice(0, 4).map((step) => (
                <div
                  key={step.label}
                  className="rounded-sm border border-[#171916]/18 bg-[#F9FAF6]/90 p-2.5"
                >
                  <div className="font-mono text-[11px] font-semibold text-[#171916]">
                    {step.label}
                  </div>
                  <div className="mt-0.5 text-xs leading-snug text-[#62665F]">{step.detail}</div>
                </div>
              ))}
            </div>
          ) : (
            item.caption && (
              <p className="max-w-md text-sm leading-relaxed text-[#62665F]">{item.caption}</p>
            )
          )}
        </div>
      ) : (
        <div className="my-auto truncate font-serif text-xs font-medium text-[#171916]">
          {item.title || serialLabel}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#171916]/15 pt-2 font-mono text-[10px] text-[#62665F]">
        <span>{isHero ? "Add image or video URL in Admin" : "Preview"}</span>
        <span>{item.stack?.slice(0, isHero ? 4 : 2).join(" · ") || "MERN"}</span>
      </div>
    </div>
  );
}

/**
 * GSAP Flip Project Showcase:
 * Left serial card rail -> Middle dynamic project details (with Live Preview & GitHub) -> Right hero media card.
 * Clicking any serial card on the left uses GSAP Flip (`simple: true`) to smoothly swap the card DOM node
 * into the large right-side media preview without remounting or layout lag.
 */
export function GsapFlipCard({
  items = [],
  title = "Selected Projects",
  meta = "Full-Stack Engineering",
  description = "",
  backgroundColor = "var(--surface, #F2F4ED)",
  textColor = "var(--ink, #171916)",
  mutedColor = "var(--muted, #62665F)",
  rounded = 12,
  thumbWidth = 112,
  thumbHeight = 126,
  thumbGap = 12,
  heroWidth = 520,
  heroHeight = 560,
  duration = 0.58,
  ease = "power3.inOut",
  stackOffsetX = 3,
  stackOffsetY = 9,
  stackRotation = 0,
  showCounter = true,
  defaultOpened = true,
  dismissible = false,
  onClose,
  className = "",
}: GsapFlipCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [order, setOrder] = useState<number[]>(() => items.map((_, i) => i));
  const [opened, setOpened] = useState(defaultOpened);
  const [stageWidth, setStageWidth] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const isAnimatingRef = useRef(false);

  // Sync order when Admin adds/removes projects cleanly without clobbering on same length
  useEffect(() => {
    setOrder(items.map((_, i) => i));
  }, [items]);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const registerCard = useCallback((index: number, node: HTMLButtonElement | null) => {
    if (node) cardRefs.current.set(index, node);
    else cardRefs.current.delete(index);
  }, []);

  const orderedCards = useCallback(
    () => order.map((i) => cardRefs.current.get(i)).filter(Boolean) as HTMLButtonElement[],
    [order]
  );

  const effectiveWidth = stageWidth || (typeof window !== "undefined" ? window.innerWidth : 1280);
  const isMobile = effectiveWidth < 900;
  const railCount = Math.max(items.length - 1, 0);
  const scale = effectiveWidth < 1180 ? Math.max(0.76, effectiveWidth / 1180) : 1;
  const tW = Math.round(thumbWidth * scale);
  const tH = Math.round(thumbHeight * scale);
  const gap = Math.round(thumbGap * scale);
  const hW = Math.max(300, Math.min(Math.round(heroWidth * scale), Math.round(effectiveWidth * 0.41)));
  const hH = Math.max(340, Math.round(heroHeight * (hW / heroWidth || 1)));
  const railX = Math.max(20, Math.round(effectiveWidth * 0.035));
  const heroX = Math.max(railX + tW + 260, effectiveWidth - hW - railX);

  const slotBox = useCallback(
    (slot: number) => {
      if (slot === 0) {
        return { x: heroX, y: 0, w: hW, h: hH, r: rounded, z: items.length + 2 };
      }
      const railHeight = railCount * tH + Math.max(0, railCount - 1) * gap;
      const top = -railHeight / 2 + (slot - 1) * (tH + gap);
      return {
        x: railX,
        y: top + tH / 2,
        w: tW,
        h: tH,
        r: Math.max(6, Math.round(rounded * 0.7)),
        z: items.length - slot,
      };
    },
    [heroX, hW, hH, railX, tW, tH, gap, railCount, rounded, items.length]
  );

  const select = useCallback(
    (itemIndex: number) => {
      if (itemIndex === order[0] || isAnimatingRef.current) return;
      if (!isMobile) {
        flipStateRef.current = Flip.getState(orderedCards(), { props: "borderRadius" });
      }
      setOrder((prev) => {
        const next = [...prev];
        const from = next.indexOf(itemIndex);
        if (from === -1) return prev;
        next[from] = next[0];
        next[0] = itemIndex;
        return next;
      });
    },
    [order, orderedCards, isMobile]
  );

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;
    if (reducedMotion || isMobile) return;

    isAnimatingRef.current = true;
    Flip.from(state, {
      duration,
      ease,
      absolute: true,
      simple: true,
      props: "borderRadius",
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
  }, [order, duration, ease, reducedMotion, isMobile]);

  const activeIndex = order[0] ?? 0;
  const activeItem = items[activeIndex];

  // Lightweight GPU fade-slide on project switch — zero DOM SplitText teardown overhead
  useLayoutEffect(() => {
    const el = detailsRef.current;
    if (!el || reducedMotion) return;
    const tween = gsap.fromTo(
      el,
      { opacity: 0.25, y: 10 },
      { opacity: 1, y: 0, duration: 0.34, ease: "power2.out", clearProps: "transform" }
    );
    return () => {
      tween.kill();
    };
  }, [activeIndex, reducedMotion]);

  const close = useCallback(() => {
    if (!dismissible || !opened || isAnimatingRef.current) return;
    if (reducedMotion) {
      setOpened(false);
      onClose?.();
      return;
    }
    const state = Flip.getState(orderedCards(), { props: "borderRadius" });
    setOpened(false);
    requestAnimationFrame(() => {
      isAnimatingRef.current = true;
      Flip.from(state, {
        duration: duration * 0.9,
        ease,
        absolute: true,
        simple: true,
        props: "borderRadius",
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });
    });
    onClose?.();
  }, [dismissible, opened, reducedMotion, orderedCards, duration, ease, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) {
        close();
        return;
      }
      if (!opened || items.length < 2) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") select(order[1]);
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") select(order[order.length - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [order, select, close, opened, items.length, dismissible]);

  if (items.length === 0) return null;

  const activeTitle = activeItem?.title || title;
  const activeMeta = activeItem?.meta || meta;
  const activeDescription = activeItem?.caption || description;
  const activeHighlights = activeItem?.highlights || [];
  const activeStack = activeItem?.stack || [];
  const activeSerial = activeItem?.serial || String(activeIndex + 1).padStart(2, "0");

  const cardStyle = (itemIndex: number): CSSProperties => {
    const slot = order.indexOf(itemIndex);
    if (!opened) {
      const w = Math.min(220 * scale, effectiveWidth * 0.42);
      const h = w * 1.35;
      return {
        position: "absolute",
        left: effectiveWidth / 2 - w / 2,
        top: "50%",
        width: w,
        height: h,
        borderRadius: Math.round(rounded * 0.8),
        transform: `translate3d(${slot * stackOffsetX}px, calc(-50% + ${slot * stackOffsetY}px), 0) rotate(${slot * stackRotation}deg)`,
        zIndex: items.length - slot,
        willChange: "transform",
      };
    }
    const box = slotBox(slot);
    return {
      position: "absolute",
      left: box.x,
      top: "50%",
      width: box.w,
      height: box.h,
      borderRadius: box.r,
      transform: `translate3d(0, calc(-50% + ${box.y}px), 0)`,
      zIndex: box.z,
      willChange: "transform",
    };
  };

  if (isMobile) {
    return (
      <div
        ref={rootRef}
        className={`hxs-gsap-flip-card relative w-full ${className}`}
        style={{ background: backgroundColor, color: textColor }}
      >
        <div className="container flex flex-col gap-6 py-8">
          {showCounter && (
            <div className="font-mono text-xs tracking-wider">
              <span className="font-semibold">{activeSerial}</span>
              <span style={{ color: mutedColor }}> / {String(items.length).padStart(2, "0")}</span>
            </div>
          )}

          {activeItem && (
            <div
              className="relative aspect-[4/3] w-full overflow-hidden border border-[#171916]/25 bg-[#E7EAE0]"
              style={{ borderRadius: rounded }}
            >
              <MediaSurface item={activeItem} isHero serialLabel={activeSerial} />
            </div>
          )}

          {/* Left serial list adapted cleanly as horizontal index pills on mobile */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Projects serial selector">
            {items.map((item, idx) => {
              const label = item.serial || String(idx + 1).padStart(2, "0");
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id ?? idx}
                  type="button"
                  onClick={() => select(idx)}
                  aria-current={selected || undefined}
                  className="inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors"
                  style={{
                    borderColor: selected ? "#171916" : "rgba(23,25,22,0.22)",
                    background: selected ? "#171916" : "#F6F8F4",
                    color: selected ? "#F2F4ED" : "#171916",
                  }}
                >
                  <span>{label}</span>
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>

          <div ref={detailsRef} className="flex flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: mutedColor }}>
              {activeMeta}
            </p>
            <h1 className="m-0 font-serif text-4xl leading-[1.02] tracking-tight">{activeTitle}</h1>
            {activeDescription && (
              <p className="m-0 text-base leading-relaxed" style={{ color: mutedColor }}>
                {activeDescription}
              </p>
            )}
            {activeHighlights.length > 0 && (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm leading-relaxed">
                {activeHighlights.map((line) => (
                  <li key={line} className="flex items-baseline gap-2">
                    <span className="font-mono text-xs text-[#2457A6]">—</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            )}
            {activeStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-sm border border-[#171916]/18 bg-[#F6F8F4] px-2.5 py-0.5 font-mono text-[11px]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {activeItem?.liveUrl ? (
                <a
                  href={activeItem.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-primary"
                >
                  <span>Live Preview</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : (
                <span className="button button-outline opacity-60">Live Preview · Link Pending</span>
              )}
              {activeItem?.githubUrl ? (
                <a
                  href={activeItem.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-outline"
                >
                  <GithubIcon className="h-[15px] w-[15px]" />
                  <span>GitHub</span>
                </a>
              ) : (
                <span className="button button-outline opacity-60">
                  <GithubIcon className="h-[15px] w-[15px]" />
                  <span>GitHub · Link Pending</span>
                </span>
              )}
              {activeItem?.onOpenDetails && (
                <button
                  type="button"
                  className="button button-outline"
                  onClick={activeItem.onOpenDetails}
                >
                  Case Study
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const middleLeft = railX + tW + Math.max(36, Math.round(effectiveWidth * 0.04));
  const middleMaxWidth = Math.max(260, heroX - middleLeft - Math.max(32, Math.round(effectiveWidth * 0.035)));

  return (
    <div
      ref={rootRef}
      className={`hxs-gsap-flip-card relative w-full overflow-hidden ${className}`}
      style={{
        background: backgroundColor,
        color: textColor,
        position: "relative",
        width: "100%",
        minHeight: "calc(100svh - var(--nav-height, 74px))",
      }}
    >
      {/* Serial project index bar along left margin */}
      <div
        className="absolute top-6 z-40 flex items-center gap-3"
        style={{ left: railX }}
      >
        {showCounter && (
          <div className="font-mono text-xs tracking-wider">
            <span className="font-semibold">{activeSerial}</span>
            <span style={{ color: mutedColor }}> / {String(items.length).padStart(2, "0")}</span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Projects list">
          {items.map((item, idx) => {
            const label = item.serial || String(idx + 1).padStart(2, "0");
            const selected = idx === activeIndex;
            return (
              <button
                key={item.id ?? idx}
                type="button"
                onClick={() => select(idx)}
                aria-current={selected || undefined}
                className="rounded-sm border px-2 py-0.5 font-mono text-[11px] transition-colors"
                style={{
                  borderColor: selected ? "#171916" : "rgba(23,25,22,0.22)",
                  background: selected ? "#171916" : "#F6F8F4",
                  color: selected ? "#F2F4ED" : "#62665F",
                }}
              >
                {label} · {item.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Left vertical serial anchor card when only 1 project exists */}
      {items.length === 1 && (
        <div
          className="absolute top-1/2 -translate-y-1/2 z-10 flex flex-col justify-between border border-[#171916]/30 bg-[#F6F8F4] p-2.5 shadow-[2px_2px_0_rgba(23,25,22,0.12)]"
          style={{
            left: railX,
            width: tW,
            height: tH,
            borderRadius: Math.max(6, Math.round(rounded * 0.7)),
          }}
        >
          <span className="font-mono text-[11px] font-semibold text-[#2457A6]">{activeSerial}</span>
          <span className="font-serif text-sm leading-tight text-[#171916]">{activeTitle}</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#62665F]">Active</span>
        </div>
      )}

      <div
        ref={stageRef}
        onClick={(e) => {
          if (dismissible && e.target === e.currentTarget) close();
        }}
        className="relative w-full"
        style={{ position: "relative", width: "100%", minHeight: "calc(100svh - var(--nav-height, 74px))" }}
      >
        {/* Middle Details Column */}
        <div
          ref={detailsRef}
          className="absolute top-1/2 z-30 -translate-y-1/2 flex flex-col gap-3.5"
          style={{
            left: middleLeft,
            width: middleMaxWidth,
            opacity: opened ? 1 : 0,
            pointerEvents: opened ? "auto" : "none",
          }}
        >
          <p className="m-0 font-mono text-xs uppercase tracking-[0.12em]" style={{ color: mutedColor }}>
            {activeMeta}
          </p>
          <h1 className="m-0 font-serif text-[clamp(2.2rem,3.6vw,3.45rem)] font-normal leading-[1.02] tracking-[-0.02em]">
            {activeTitle}
          </h1>
          {activeDescription && (
            <p className="m-0 text-[clamp(0.95rem,1.08vw,1.05rem)] leading-[1.6]" style={{ color: mutedColor }}>
              {activeDescription}
            </p>
          )}

          {activeHighlights.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm leading-relaxed">
              {activeHighlights.slice(0, 4).map((line) => (
                <li key={line} className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-[#2457A6]">—</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}

          {activeStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-[#171916]/18 bg-[#F6F8F4] px-2.5 py-0.5 font-mono text-[11px]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Bottom actions: Live Preview & GitHub */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {activeItem?.liveUrl ? (
              <a
                href={activeItem.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="button button-primary"
              >
                <span>Live Preview</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <span
                className="button button-outline opacity-65"
                title="Add Live Preview URL in /admin → Projects"
              >
                <span>Live Preview · Add in Admin</span>
              </span>
            )}

            {activeItem?.githubUrl ? (
              <a
                href={activeItem.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="button button-outline"
              >
                <GithubIcon className="h-[15px] w-[15px]" />
                <span>GitHub</span>
              </a>
            ) : (
              <span
                className="button button-outline opacity-65"
                title="Add GitHub URL in /admin → Projects"
              >
                <GithubIcon className="h-[15px] w-[15px]" />
                <span>GitHub · Add in Admin</span>
              </span>
            )}

            {activeItem?.onOpenDetails && (
              <button
                type="button"
                className="button button-outline"
                onClick={activeItem.onOpenDetails}
              >
                <span>Case Study</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Flip Cards (Left rail thumbnails + Right large card) */}
        {items.map((item, itemIndex) => {
          const isHero = itemIndex === activeIndex;
          const serialLabel = item.serial || String(itemIndex + 1).padStart(2, "0");
          return (
            <button
              key={item.id ?? itemIndex}
              type="button"
              ref={(n) => registerCard(itemIndex, n)}
              data-flip-id={`hxs-card-${item.id ?? itemIndex}`}
              onClick={() => (!isHero ? select(itemIndex) : item.onOpenDetails?.())}
              aria-label={
                isHero
                  ? `${item.title || `Project ${serialLabel}`} preview`
                  : `Select ${item.title || `Project ${serialLabel}`}`
              }
              aria-current={isHero || undefined}
              className={`border border-[#171916]/25 p-0 overflow-hidden bg-[#F6F8F4] shadow-[0_14px_32px_-20px_rgba(23,25,22,0.35)] [-webkit-tap-highlight-color:transparent] ${
                !isHero ? "cursor-pointer hover:border-[#171916]" : "cursor-default"
              }`}
              style={cardStyle(itemIndex)}
            >
              <MediaSurface item={item} isHero={isHero} serialLabel={serialLabel} />
              {!isHero && (
                <span className="absolute left-2 top-2 rounded-sm border border-[#171916]/20 bg-[#F2F4ED]/95 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#171916]">
                  {serialLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default GsapFlipCard;
