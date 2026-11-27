"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { ModalOverlay } from "@/components/ui/ModalOverlay";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string | undefined;
}

export default function VideoModal({ isOpen, onClose, videoUrl }: VideoModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Блокировка скролла при открытом модальном окне
  useEffect(() => {
    if (isOpen) {
      lockScroll("video-modal");
    } else {
      unlockScroll("video-modal");
    }
    return () => {
      unlockScroll("video-modal");
    };
  }, [isOpen]);

  // Закрытие по клавише Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!mounted || !isOpen || !videoUrl) return null;

  const isDirectVideo =
    /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(videoUrl) ||
    videoUrl.includes("media.adlight.kz") ||
    videoUrl.includes(".r2.dev");

  const getEmbedUrl = (url: string) => {
    let embed = url;
    if (url.includes("youtube.com/watch?v=")) {
      const videoId = new URL(url).searchParams.get("v");
      if (videoId) embed = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes("youtu.be/")) {
      const videoId = url.split("youtu.be/")[1]?.split("?")[0];
      if (videoId) embed = `https://www.youtube.com/embed/${videoId}`;
    }
    return embed.includes("?") ? `${embed}&autoplay=1` : `${embed}?autoplay=1`;
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      {/* Backdrop (Фон) */}
      <ModalOverlay
        onClick={onClose}
        className="animate-in fade-in duration-300"
      />
      
      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-800 animate-in zoom-in-95 duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md group cursor-pointer"
          aria-label="Close video"
        >
          <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
        </button>

        {isDirectVideo ? (
          <video
            src={videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <iframe 
            width="100%" 
            height="100%" 
            src={getEmbedUrl(videoUrl)} 
            title="Video Review" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowFullScreen
            className="w-full h-full"
          ></iframe>
        )}
      </div>
    </div>,
    document.body
  );
}