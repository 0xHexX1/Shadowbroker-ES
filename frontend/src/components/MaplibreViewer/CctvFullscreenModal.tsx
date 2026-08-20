'use client';

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { AlertTriangle, Play, Pause, RefreshCw } from 'lucide-react';
import { useTranslation } from '@/i18n';
import HlsVideo, { type HlsVideoHandle } from '@/components/HlsVideo';

export interface CctvFullscreenModalProps {
  url: string;
  rawUrl?: string;
  mediaType: string;
  isVideo: boolean;
  cameraName: string;
  sourceAgency: string;
  cameraId: string;
  /**
   * Minimum seconds between snapshot reloads for still-image cameras.
   * The backend picks this per source (matches its proxy cache window),
   * so faster reloads would just re-serve cached bytes and burn upstream
   * quota. Only used for `image` / `satellite` / `snapshot` media types —
   * `hls` and `video` stream on their own.
   */
  refreshSeconds?: number;
  onClose: () => void;
}

/** Default when the backend does not tell us how often this source refreshes. */
const DEFAULT_REFRESH_SECONDS = 20;
/** Guard rail: never hammer an upstream faster than this. */
const MIN_REFRESH_SECONDS = 5;

export function CctvFullscreenModal({
  url,
  rawUrl = '',
  mediaType,
  isVideo,
  cameraName,
  sourceAgency,
  cameraId,
  refreshSeconds,
  onClose,
}: CctvFullscreenModalProps) {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  // Bumped on each snapshot reload; appended as ?_r=<n> so the browser
  // treats it as a fresh URL and skips its own cache.
  const [refreshTick, setRefreshTick] = useState(0);
  const [mediaError, setMediaError] = useState(false);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsVideoHandle>(null);
  const sources = useMemo(() => {
    const seen = new Set<string>();
    return [url, rawUrl]
      .map((candidate) => String(candidate || '').trim())
      .filter((candidate) => {
        if (!candidate || seen.has(candidate)) return false;
        seen.add(candidate);
        return true;
      });
  }, [rawUrl, url]);
  const activeUrl = sources[sourceIndex] || '';

  useEffect(() => {
    setSourceIndex(0);
    setMediaError(false);
    setMediaLoaded(false);
    setPaused(false);
  }, [rawUrl, url]);

  useEffect(() => {
    setMediaLoaded(false);
  }, [activeUrl]);

  // Auto-refresh still-image cameras. HLS/video ignore this — they stream.
  const isStillImage = mediaType === 'image' || mediaType === 'satellite' || mediaType === 'snapshot';
  const refreshInterval = Math.max(MIN_REFRESH_SECONDS, refreshSeconds ?? DEFAULT_REFRESH_SECONDS);
  // Seconds remaining until the next auto-refresh — shown as a countdown so
  // the user can see the loop is alive even between reloads (some sources
  // republish once a minute, and a static frame otherwise looks frozen).
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(refreshInterval);
  useEffect(() => {
    if (!isStillImage || paused || mediaError) return;
    setSecondsUntilRefresh(refreshInterval);
    const id = window.setInterval(() => {
      setSecondsUntilRefresh((s) => {
        if (s <= 1) {
          // Bumping the tick triggers the URL change (and thus reloads),
          // then we reset the countdown for the next cycle.
          setRefreshTick((n) => n + 1);
          return refreshInterval;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // refreshTick as a dep resets the countdown after a manual "refresh now".
  }, [isStillImage, paused, mediaError, refreshInterval, refreshTick]);

  const refreshNow = useCallback(() => {
    setRefreshTick((n) => n + 1);
    setSecondsUntilRefresh(refreshInterval);
  }, [refreshInterval]);

  // Append a cache-busting query parameter to force the browser to hit
  // the backend proxy again (which itself may still serve a cached bytes
  // response — that's fine, this only defeats the *browser* cache).
  const refreshedUrl = useMemo(() => {
    if (!isStillImage || !activeUrl) return activeUrl;
    const sep = activeUrl.includes('?') ? '&' : '?';
    return `${activeUrl}${sep}_r=${refreshTick}`;
  }, [activeUrl, isStillImage, refreshTick]);

  const handleMediaFailure = useCallback(() => {
    setSourceIndex((idx) => {
      const next = idx + 1;
      if (next < sources.length) {
        setMediaError(false);
        return next;
      }
      setMediaError(true);
      return idx;
    });
  }, [sources.length]);

  const handleMediaReady = useCallback(() => {
    setMediaLoaded(true);
  }, []);

  useEffect(() => {
    if (sourceIndex !== 0 || sources.length < 2 || mediaLoaded || mediaError) return;
    const timeoutMs = mediaType === 'hls' ? 3200 : 1800;
    const timer = window.setTimeout(() => {
      setSourceIndex((idx) => {
        if (idx !== 0 || mediaLoaded) return idx;
        return 1;
      });
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [mediaError, mediaLoaded, mediaType, sourceIndex, sources.length]);

  const togglePlay = useCallback(() => {
    if (mediaType === 'hls') {
      if (hlsRef.current?.paused) hlsRef.current.play();
      else hlsRef.current?.pause();
      setPaused(!hlsRef.current?.paused);
    } else if (videoRef.current) {
      if (videoRef.current.paused) videoRef.current.play();
      else videoRef.current.pause();
      setPaused(videoRef.current.paused);
    } else if (isStillImage) {
      // For still-image cameras, "play/pause" toggles the auto-refresh loop.
      setPaused((prev) => !prev);
    }
  }, [mediaType, isStillImage]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px 80px 20px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Escape') onClose();
      }}
      tabIndex={-1}
      ref={(el) => el?.focus()}
    >
      <div
        style={{
          background: 'rgba(0,0,0,0.95)',
          border: '1px solid rgba(8,145,178,0.5)',
          borderRadius: 12,
          overflow: 'hidden',
          maxWidth: 'calc(100vw - 40px)',
          maxHeight: 'calc(100vh - 80px)',
          width: 900,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 0 60px rgba(8,145,178,0.25), inset 0 0 30px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            background: 'rgba(8,51,68,0.4)',
            borderBottom: '1px solid rgba(8,145,178,0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={12} style={{ color: '#ef4444' }} />
            <span
              style={{
                fontSize: 11,
                color: '#22d3ee',
                fontFamily: 'monospace',
                letterSpacing: '0.2em',
                fontWeight: 'bold',
              }}
            >
              OPTIC INTERCEPT
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                fontSize: 10,
                color: 'rgba(8,145,178,0.6)',
                fontFamily: 'monospace',
              }}
            >
              ID: {cameraId}
            </span>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(239,68,68,0.2)',
                border: '1px solid rgba(239,68,68,0.4)',
                borderRadius: 6,
                color: '#ef4444',
                fontSize: 10,
                fontFamily: 'monospace',
                padding: '4px 10px',
                cursor: 'pointer',
                letterSpacing: '0.1em',
              }}
            >
              ✕ CLOSE
            </button>
          </div>
        </div>

        {/* Metadata row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            fontSize: 10,
            fontFamily: 'monospace',
            borderBottom: '1px solid rgba(8,51,68,0.5)',
          }}
        >
          <span style={{ color: '#22d3ee', letterSpacing: '0.15em' }}>{sourceAgency}</span>
          <span style={{ color: '#ef4444', letterSpacing: '0.1em', fontWeight: 'bold' }}>
            REC // {new Date().toLocaleTimeString('en-GB', { hour12: false })}
          </span>
          <span
            style={{
              color: 'rgba(8,145,178,0.7)',
              letterSpacing: '0.1em',
              background: 'rgba(8,145,178,0.1)',
              border: '1px solid rgba(8,145,178,0.2)',
              borderRadius: 4,
              padding: '2px 8px',
            }}
          >
            {mediaType.toUpperCase()}
          </span>
        </div>

        {/* Media area */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            background: '#000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 400,
            overflow: 'hidden',
          }}
        >
          {activeUrl ? (
            <>
              {mediaType === 'video' && !mediaError && (
                <video
                  key={activeUrl}
                  ref={videoRef}
                  src={activeUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={handleMediaFailure}
                  onCanPlay={handleMediaReady}
                  onLoadedData={handleMediaReady}
                  onPlaying={handleMediaReady}
                  style={{
                    maxWidth: '100%',
                    maxHeight: 'calc(100vh - 260px)',
                    objectFit: 'contain',
                    filter: 'contrast(1.25) saturate(0.5)',
                  }}
                />
              )}
              {mediaType === 'hls' && !mediaError && (
                <HlsVideo
                  key={activeUrl}
                  ref={hlsRef}
                  url={activeUrl}
                  onError={handleMediaFailure}
                  onLoaded={handleMediaReady}
                  className="max-w-full max-h-[calc(100vh-260px)] object-contain"
                />
              )}
              {mediaType === 'mjpeg' && (
                <img
                  key={activeUrl}
                  src={refreshedUrl}
                  alt="MJPEG Feed"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 'calc(100vh - 260px)',
                    objectFit: 'contain',
                    filter: 'contrast(1.25) saturate(0.5)',
                  }}
                  onError={handleMediaFailure}
                  onLoad={handleMediaReady}
                />
              )}
              {(mediaType === 'image' || mediaType === 'satellite') && (
                <img
                  key={activeUrl}
                  src={refreshedUrl}
                  alt="CCTV Feed"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 'calc(100vh - 260px)',
                    objectFit: 'contain',
                    filter: 'contrast(1.25) saturate(0.5)',
                  }}
                  onError={handleMediaFailure}
                  onLoad={handleMediaReady}
                />
              )}

              {/* Media error fallback */}
              {mediaError && (
                <div style={{ fontSize: 11, color: 'rgba(239,68,68,0.7)', fontFamily: 'monospace', letterSpacing: '0.15em', textAlign: 'center', padding: 40 }}>
                  FEED UNAVAILABLE<br />
                  <span style={{ fontSize: 9, color: 'rgba(148,163,184,0.5)' }}>proxy and direct source both failed</span>
                </div>
              )}

              {/* REC overlay */}
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 14,
                  fontSize: 9,
                  color: '#22d3ee',
                  background: 'rgba(0,0,0,0.6)',
                  padding: '2px 6px',
                  fontFamily: 'monospace',
                  letterSpacing: '0.1em',
                  borderRadius: 2,
                }}
              >
                REC // 00:00:00:00
              </div>

              {/* Live snapshot indicator + manual refresh button (still images only) */}
              {isStillImage && !mediaError && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      color: paused ? '#94a3b8' : '#22d3ee',
                      background: 'rgba(0,0,0,0.6)',
                      padding: '3px 8px',
                      fontFamily: 'monospace',
                      letterSpacing: '0.08em',
                      borderRadius: 2,
                    }}
                    title={t('cctv.refreshHelp')}
                  >
                    {paused
                      ? t('cctv.autoRefreshPaused')
                      : t('cctv.nextRefreshIn').replace('{seconds}', String(secondsUntilRefresh))}
                  </span>
                  <button
                    type="button"
                    onClick={refreshNow}
                    title={t('cctv.refreshNow')}
                    aria-label={t('cctv.refreshNow')}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 2,
                      background: 'rgba(0,0,0,0.6)',
                      border: '1px solid rgba(8,145,178,0.5)',
                      color: '#22d3ee',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              )}

              {/* Play/Pause overlay for video streams AND still-image cameras
                  (for stills, "pause" freezes the auto-refresh loop). */}
              {(isVideo || isStillImage) && !mediaError && (
                <button
                  onClick={togglePlay}
                  style={{
                    position: 'absolute',
                    bottom: 14,
                    right: 14,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.7)',
                    border: '1px solid rgba(8,145,178,0.5)',
                    color: '#22d3ee',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background = 'rgba(8,51,68,0.8)';
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background = 'rgba(0,0,0,0.7)';
                  }}
                >
                  {paused ? <Play size={18} /> : <Pause size={18} />}
                </button>
              )}
            </>
          ) : (
            <div
              style={{
                fontSize: 12,
                color: 'rgba(8,145,178,0.4)',
                fontFamily: 'monospace',
                letterSpacing: '0.2em',
              }}
            >
              NO SIGNAL
            </div>
          )}
        </div>

        {/* Location bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            background: 'rgba(8,51,68,0.3)',
            borderTop: '1px solid rgba(8,145,178,0.2)',
          }}
        >
          <span
            style={{
              fontSize: 10,
              color: '#22d3ee',
              fontFamily: 'monospace',
              letterSpacing: '0.15em',
              fontWeight: 'bold',
            }}
          >
            {cameraName}
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            {activeUrl && (
              <>
                <a
                  href={rawUrl || activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'rgba(8,145,178,0.2)',
                    border: '1px solid rgba(8,145,178,0.5)',
                    borderRadius: 6,
                    color: '#22d3ee',
                    fontSize: 10,
                    fontFamily: 'monospace',
                    padding: '5px 14px',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    letterSpacing: '0.15em',
                    fontWeight: 'bold',
                  }}
                >
                  OPEN SOURCE ↗
                </a>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(rawUrl || activeUrl);
                    } catch { /* ignore */ }
                  }}
                  style={{
                    background: 'rgba(8,145,178,0.15)',
                    border: '1px solid rgba(8,145,178,0.4)',
                    borderRadius: 6,
                    color: '#22d3ee',
                    fontSize: 10,
                    fontFamily: 'monospace',
                    padding: '5px 14px',
                    cursor: 'pointer',
                    letterSpacing: '0.15em',
                    fontWeight: 'bold',
                  }}
                >
                  COPY URL
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
