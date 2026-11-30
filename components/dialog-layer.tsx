import { useLayoutEffect, useRef, type ReactNode, type MouseEventHandler } from "react";
import { createPortal } from "react-dom";

export default function DialogLayer({ children, className = "", onClick }: {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
}) {
  const layer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const element = layer.current;
    if (!viewport || !element) return;
    const fit = () => {
      element.style.setProperty("--dialog-top", viewport.offsetTop + "px");
      element.style.setProperty("--dialog-height", viewport.height + "px");
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, []);

  return createPortal(
    <div ref={layer} className={"v2-dialog-overlay orbit-dialog-layer " + className}
      onClick={event => { if (event.target === event.currentTarget) onClick?.(event); }}>
      {children}
    </div>,
    document.querySelector(".alm-app") ?? document.body,
  );
}
