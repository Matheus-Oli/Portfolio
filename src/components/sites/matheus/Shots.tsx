"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "./projects";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Screenshot gallery, with an optional video as the second slide: a native horizontal scroller with mandatory snap (so touch/swipe and
 * trackpads work as-is). Arrows and dots only drive scrollTo; the index follows the scroll position.
 */
export function Shots({ images, video, name }: { images: string[]; video?: ProjectVideo; name: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const slides: (string | ProjectVideo)[] = video ? [images[0], video, ...images.slice(1)] : images;
  const count = slides.length;
  const many = count > 1;

  // The video only plays while its slide is the current one.
  useEffect(() => {
    if (index !== 1) videoRef.current?.pause();
  }, [index]);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (track) setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }, []);

  const go = useCallback(
    (target: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(target, count - 1));
      track.scrollTo({ left: clamped * track.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    [count],
  );

  return (
    <div className="shots">
      <div className="shots__track" ref={trackRef} onScroll={onScroll}>
        {slides.map((slide, i) =>
          typeof slide === "string" ? (
            <div key={slide} className="shots__slide">
              <Image
                src={slide}
                alt={many ? `${name} — captura de tela, item ${i + 1} de ${count}` : `${name} — captura de tela`}
                width={1920}
                height={1080}
                sizes="(max-width: 1180px) 100vw, 1180px"
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
          ) : (
            <div key={slide.src} className="shots__slide">
              <video
                ref={videoRef}
                src={slide.src}
                poster={slide.poster}
                aria-label={`${name}: ${slide.title}`}
                width={1920}
                height={1080}
                controls
                muted
                playsInline
                preload="none"
              />
            </div>
          ),
        )}
      </div>
      {many ? (
        <div className="shots__bar">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Item anterior">
            <span aria-hidden>←</span>
          </button>
          <div className="shots__dots">
            {slides.map((slide, i) => (
              <button
                key={typeof slide === "string" ? slide : slide.src}
                type="button"
                className="shots__dot"
                aria-label={typeof slide === "string" ? `Captura ${i + 1}` : `Vídeo: ${slide.title}`}
                aria-current={i === index}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <span className="shots__count">
            {index + 1} / {count}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === count - 1}
            aria-label="Próximo item"
          >
            <span aria-hidden>→</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
