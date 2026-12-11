"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { api } from "../client/api.mjs";
import DialogLayer from "./dialog-layer";
import "./journal-gallery.css";

function Photo({ id, alt, onOpen }: { id: string; alt: string; onOpen: (src: string) => void }) {
  const host = useRef<HTMLButtonElement>(null);
  const [src, setSrc] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void api("/api/media/" + id).then(result => {
        if (active) setSrc(result.dataUrl);
      }).catch(() => {
        if (active) setError(true);
      });
    }, { rootMargin: "150px" });
    if (host.current) observer.observe(host.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [id]);

  return <button ref={host} type="button" className="journal-photo"
    onClick={() => { if (src) onOpen(src); }} aria-label={"放大查看" + alt}>
    {src ? <img src={src} alt={alt} loading="lazy" decoding="async" /> :
      <span><ImageIcon size={20} /><small>{error ? "联网后查看" : "正在载入"}</small></span>}
  </button>;
}

export default function JournalGallery({ ids, title = "手记照片" }: { ids: string[]; title?: string }) {
  const [large, setLarge] = useState("");
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!large) return;
    const previous = document.activeElement;
    close.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [large]);

  if (!ids.length) return null;
  return <>
    <div className="journal-gallery">
      {ids.map((id, index) => <Photo key={id} id={id} alt={title + " " + (index + 1)} onOpen={setLarge} />)}
    </div>
    {large && <DialogLayer className="journal-photo-lightbox" onClick={() => setLarge("")}>
      <section className="photo-viewer" role="dialog" aria-modal="true" aria-label="查看手记图片"
        onClick={event => { if (event.target === event.currentTarget) setLarge(""); }}
        onKeyDown={event => {
          if (event.key === "Escape") {
            event.stopPropagation();
            setLarge("");
          }
        }}>
        <button ref={close} type="button" className="photo-viewer-close" aria-label="关闭图片"
          onClick={() => setLarge("")}><X size={22} /></button>
        <div className="photo-viewer-image"><img src={large} alt={title} /></div>
      </section>
    </DialogLayer>}
  </>;
}
