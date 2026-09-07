"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";

interface TikTokEmbedProps {
  url: string | undefined;
  searchQuery: string;
}

const SCRIPT_SRC = "https://www.tiktok.com/embed.js";

function parseVideoId(url: string): string | null {
  const m = url.match(/\/video\/(\d+)/);
  return m ? m[1] : null;
}

function ensureScript() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
  const s = document.createElement("script");
  s.src = SCRIPT_SRC;
  s.async = true;
  document.body.appendChild(s);
}

export default function TikTokEmbed({ url, searchQuery }: TikTokEmbedProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const videoId = url ? parseVideoId(url) : null;

  useEffect(() => {
    if (!ref.current || !videoId) return;
    const el = ref.current;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            obs.disconnect();
            break;
          }
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [videoId]);

  useEffect(() => {
    if (!visible) return;
    ensureScript();
    const t = window.setTimeout(() => setTimedOut(true), 6000);
    return () => window.clearTimeout(t);
  }, [visible]);

  if (!videoId) {
    const q = encodeURIComponent(searchQuery);
    return (
      <a
        href={`https://www.tiktok.com/search?q=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-soft w-full md:w-auto"
      >
        <span aria-hidden>🎵</span>
        <span>Xem trên TikTok</span>
        <ExternalLink size={14} strokeWidth={2.2} />
      </a>
    );
  }

  return (
    <div ref={ref} className="w-full max-w-[420px] mx-auto md:mx-0">
      {!visible && (
        <div
          className="rounded-2xl bg-bg-soft animate-pulse"
          style={{ aspectRatio: "9 / 16" }}
          aria-label="Đang tải TikTok"
        />
      )}
      {visible && !timedOut && (
        <blockquote
          className="tiktok-embed"
          cite={url}
          data-video-id={videoId}
          style={{ maxWidth: 420, minWidth: 280 }}
        >
          <section />
        </blockquote>
      )}
      {visible && timedOut && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-soft w-full"
        >
          <span>TikTok không tải được — mở app</span>
          <ExternalLink size={14} strokeWidth={2.2} />
        </a>
      )}
    </div>
  );
}
