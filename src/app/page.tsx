"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CoverScreen from "@/components/CoverScreen";
import HeroDetails from "@/components/HeroDetails";
import QuranVerse from "@/components/QuranVerse";
import AudioPlayer from "@/components/AudioPlayer";
import CoupleSection from "@/components/CoupleSection";
import CountdownSection from "@/components/CountdownSection";
import EventDetails from "@/components/EventDetails";
import PhotoGallery from "@/components/PhotoGallery";
import RsvpSection from "@/components/RsvpSection";
import ClosingSection from "@/components/ClosingSection";
import ScrollIndicator from "@/components/ScrollIndicator";

const YOUTUBE_VIDEO_ID = "sBiSqt8k3U4";

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy: () => void;
}

interface YTPlayerEvent {
  target: YTPlayer;
  data?: number;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number | undefined>;
          events?: {
            onReady?: (event: YTPlayerEvent) => void;
            onStateChange?: (event: YTPlayerEvent) => void;
            onError?: (event: YTPlayerEvent) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function WeddingContent() {
  const searchParams = useSearchParams();
  const guestName =
    searchParams.get("to") || searchParams.get("guest") || undefined;

  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const playerReadyRef = useRef(false);
  const shouldPlayOnReadyRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const initPlayer = () => {
      if (!isMounted || !playerContainerRef.current || !window.YT?.Player) {
        return;
      }

      const mountEl = document.createElement("div");
      playerContainerRef.current.innerHTML = "";
      playerContainerRef.current.appendChild(mountEl);

      playerRef.current = new window.YT.Player(mountEl, {
        height: 200,
        width: 200,
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin:
            typeof window !== "undefined" ? window.location.origin : undefined,
        },
        events: {
          onReady: (event) => {
            if (!isMounted) return;
            playerReadyRef.current = true;
            event.target.setVolume(80);
            if (shouldPlayOnReadyRef.current) {
              event.target.unMute();
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (!isMounted || !window.YT) return;
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlayingMusic(true);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              setIsPlayingMusic(false);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              event.target.seekTo(0, true);
              event.target.playVideo();
            }
          },
          onError: () => {
            if (!isMounted) return;
            setIsPlayingMusic(false);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };

      if (!document.getElementById("youtube-iframe-api")) {
        const script = document.createElement("script");
        script.id = "youtube-iframe-api";
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      isMounted = false;
      playerReadyRef.current = false;
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown errors if iframe was already removed
      }
      playerRef.current = null;
      if (playerContainerRef.current) {
        playerContainerRef.current.innerHTML = "";
      }
    };
  }, []);

  const handleOpenInvitation = () => {
    setIsInvitationOpen(true);
    shouldPlayOnReadyRef.current = true;
    if (playerRef.current && playerReadyRef.current) {
      try {
        playerRef.current.unMute();
        playerRef.current.setVolume(80);
        playerRef.current.playVideo();
        setIsPlayingMusic(true);
      } catch {
        setIsPlayingMusic(false);
      }
    }
  };

  const toggleMusic = () => {
    if (isPlayingMusic) {
      shouldPlayOnReadyRef.current = false;
      try {
        playerRef.current?.pauseVideo();
      } catch {
        // Ignore pause errors
      }
      setIsPlayingMusic(false);
    } else {
      shouldPlayOnReadyRef.current = true;
      if (playerRef.current && playerReadyRef.current) {
        try {
          playerRef.current.unMute();
          playerRef.current.setVolume(80);
          playerRef.current.playVideo();
          setIsPlayingMusic(true);
        } catch {
          setIsPlayingMusic(false);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF3ED] flex justify-center items-start selection:bg-[#EFA1B4] selection:text-[#6D1A36]">
      {/* Hidden YouTube background music player */}
      <div
        ref={playerContainerRef}
        aria-hidden="true"
        className="fixed -top-[250px] -left-[250px] w-[200px] h-[200px] opacity-0 pointer-events-none overflow-hidden"
      />

      {/* Main Container: Seamless mobile-first experience, no artificial card border/frame */}
      <main className="w-full max-w-[460px] min-h-screen bg-[#FAF3ED] relative overflow-x-hidden flex flex-col">
        {/* Cover / Splash Screen with curtains */}
        <CoverScreen
          isOpen={isInvitationOpen}
          onOpen={handleOpenInvitation}
          guestName={guestName}
        />

        {/* Invitation Content (scrollable after opening) */}
        <div
          className={`transition-opacity duration-1000 ${
            isInvitationOpen
              ? "opacity-100"
              : "opacity-0 pointer-events-none select-none h-0 overflow-hidden"
          }`}
        >
          <ScrollIndicator />
          <HeroDetails />
          <QuranVerse />
          <AudioPlayer
            isPlaying={isPlayingMusic}
            onTogglePlay={toggleMusic}
          />
          <CoupleSection />
          <CountdownSection />
          <EventDetails />
          <PhotoGallery />
          <RsvpSection defaultGuestName={guestName} />
          <ClosingSection />
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF3ED]" />}>
      <WeddingContent />
    </Suspense>
  );
}
