import { useState, useRef, useCallback, useEffect } from "react";
import type { Station } from "@/data/stations";

const MAX_RETRIES = 50;
const RETRY_DELAYS = [2000, 3000, 5000, 8000, 10000];

function getRetryDelay(attempt: number): number {
  return RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)];
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);

  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentStationRef = useRef<Station | null>(null);
  const shouldPlayRef = useRef(false);
  const retryCountRef = useRef(0);

  // Keep ref in sync
  useEffect(() => {
    currentStationRef.current = currentStation;
  }, [currentStation]);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    retryCountRef.current = 0;
    setIsReconnecting(false);
    setReconnectAttempt(0);
  }, []);

  const attemptReconnect = useCallback(() => {
    const audio = audioRef.current;
    const station = currentStationRef.current;
    if (!audio || !station || !shouldPlayRef.current) return;

    if (retryCountRef.current >= MAX_RETRIES) {
      clearRetryTimer();
      setIsPlaying(false);
      setIsLoading(false);
      return;
    }

    const delay = getRetryDelay(retryCountRef.current);
    retryCountRef.current += 1;
    setReconnectAttempt(retryCountRef.current);
    setIsReconnecting(true);

    retryTimerRef.current = setTimeout(() => {
      const currentAudio = audioRef.current;
      const currentStn = currentStationRef.current;
      if (!currentAudio || !currentStn || !shouldPlayRef.current) return;

      // Add cache-busting param to force fresh stream
      const separator = currentStn.src.includes("?") ? "&" : "?";
      const freshUrl = `${currentStn.src}${separator}_t=${Date.now()}`;

      currentAudio.pause();
      currentAudio.src = freshUrl;
      currentAudio.load();
      setIsLoading(true);
      currentAudio.play().catch(() => {
        // Will trigger error -> another retry
      });
    }, delay);
  }, [clearRetryTimer]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;

    const onPlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setIsReconnecting(false);
      setReconnectAttempt(0);
      retryCountRef.current = 0;
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };

    const onPause = () => {
      setIsPlaying(false);
    };

    const onWaiting = () => {
      setIsLoading(true);
    };

    const onError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      // Auto-reconnect if we should be playing
      if (shouldPlayRef.current && currentStationRef.current) {
        attemptReconnect();
      }
    };

    const onStalled = () => {
      // Stream stalled - may need reconnect
      if (shouldPlayRef.current && currentStationRef.current) {
        // Give it a moment, then reconnect if still stalled
        setTimeout(() => {
          if (audio.paused && shouldPlayRef.current) {
            attemptReconnect();
          }
        }, 5000);
      }
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("error", onError);
    audio.addEventListener("stalled", onStalled);

    return () => {
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("stalled", onStalled);
      audio.pause();
      audio.src = "";
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
    };
  }, [attemptReconnect]);

  const play = useCallback(
    (station: Station) => {
      const audio = audioRef.current;
      if (!audio) return;

      clearRetryTimer();

      if (currentStation?.id === station.id) {
        if (isPlaying) {
          shouldPlayRef.current = false;
          audio.pause();
        } else {
          shouldPlayRef.current = true;
          setIsLoading(true);
          audio.play().catch(() => {
            // If resuming fails, reload the stream
            audio.src = station.src;
            audio.load();
            audio.play().catch(() => setIsLoading(false));
          });
        }
        return;
      }

      shouldPlayRef.current = true;
      audio.pause();
      audio.src = station.src;
      audio.load();
      setCurrentStation(station);
      setIsLoading(true);
      audio.play().catch(() => setIsLoading(false));

      // Media Session API
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: station.title,
          artist: station.city.name,
          artwork: [{ src: station.cover, sizes: "256x256", type: "image/jpeg" }],
        });
      }
    },
    [currentStation, isPlaying, clearRetryTimer]
  );

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    shouldPlayRef.current = false;
    clearRetryTimer();
    audio.pause();
    audio.src = "";
    setCurrentStation(null);
    setIsPlaying(false);
    setIsLoading(false);
  }, [clearRetryTimer]);

  return {
    currentStation,
    isPlaying,
    isLoading,
    isReconnecting,
    reconnectAttempt,
    play,
    stop,
  };
}
