/**
 * Optima's custom video player.
 *
 * A YouTube video is the transport; none of YouTube's UI is used. The IFrame
 * Player API drives playback while every control is ours, so the player looks
 * and behaves like part of the app rather than an embed dropped into a card.
 *
 * Design notes worth knowing before editing:
 *
 *  - The iframe is pointer-events-none. Every click lands on our overlay, which
 *    is what lets tap-to-pause work and stops YouTube's own chrome appearing.
 *  - The player object is created lazily on first play. On a feed of many
 *    videos that keeps us from opening a dozen sockets and megabytes of player
 *    JS for cards the student never watches — which matters on the metered
 *    connections this app targets.
 *  - Progress is polled at 4Hz while playing rather than with rAF. The API has
 *    no timeupdate event, and 250ms is imperceptible on a progress bar while
 *    costing a fraction of a frame budget.
 */

import React, { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Gauge,
  RotateCcw,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import {
  PLAYBACK_RATES,
  YT_STATE,
  YTPlayer,
  extractStartSeconds,
  extractYouTubeId,
  formatTimecode,
  loadYouTubeApi,
  youTubeThumbnail,
} from '../../lib/youtube';

export interface YouTubePlayerProps {
  /** A video id, or any YouTube URL shape (watch / embed / youtu.be / shorts). */
  source: string;
  /** Used for the accessible name of the player region. */
  title: string;
  poster?: string;
  /** Begin playing as soon as the player is ready. Ignored under data saver. */
  autoPlay?: boolean;
  startSeconds?: number;
  muted?: boolean;
  loop?: boolean;
  highContrast?: boolean;
  /** Suppresses autoplay and drops to a lower-resolution poster. */
  dataSaverMode?: boolean;
  reducedMotion?: boolean;
  /** 16:9 for lectures, 9:16 for EduReels, or fill a sized parent. */
  aspect?: 'video' | 'reel' | 'fill';
  className?: string;
  onEnded?: () => void;
  onPlayStateChange?: (playing: boolean) => void;
}

const CONTROL_HIDE_DELAY = 2600;

/**
 * Imperative surface for parents that own their own chrome — EduReels keeps its
 * chapter dock and mute button in its own overlay, and needs to drive playback
 * without remounting the iframe (which is what the old implementation did, and
 * why jumping to a chapter used to restart the video from zero).
 */
export interface YouTubePlayerHandle {
  play(): void;
  pause(): void;
  toggle(): void;
  seekTo(seconds: number): void;
  setMuted(muted: boolean): void;
  setRate(rate: number): void;
  isPlaying(): boolean;
}

export const YouTubePlayer = forwardRef<YouTubePlayerHandle, YouTubePlayerProps>(function YouTubePlayer({
  source,
  title,
  poster,
  autoPlay = false,
  startSeconds,
  muted = false,
  loop = false,
  highContrast = false,
  dataSaverMode = false,
  reducedMotion = false,
  aspect = 'video',
  className = '',
  onEnded,
  onPlayStateChange,
}, ref) {
  const videoId = extractYouTubeId(source);
  const resolvedStart = startSeconds ?? extractStartSeconds(source);

  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const pollRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  /** A seek requested before the player existed; applied once it is ready. */
  const pendingSeekRef = useRef<number | null>(null);
  /**
   * Set when activation came from a user gesture. `autoPlay` alone cannot carry
   * this: a card that mounts paused still has to start playing when its poster
   * is tapped, and at that moment there is no player to call playVideo on.
   */
  const pendingPlayRef = useRef(false);

  const baseId = useId();
  const speedMenuId = `${baseId}-speed`;

  // `activated` gates creating the player at all — see the lazy-mount note.
  const [activated, setActivated] = useState(autoPlay && !dataSaverMode);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<number>(1);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** Drives the centre-screen burst. Incrementing remounts the element. */
  const [burst, setBurst] = useState<{ key: number; playing: boolean } | null>(null);

  const aspectClass =
    aspect === 'reel' ? 'aspect-[9/16]' : aspect === 'fill' ? 'h-full w-full' : 'aspect-video';

  /* -------------------------------------------------------------------- */
  /* Player lifecycle                                                      */
  /* -------------------------------------------------------------------- */

  useEffect(() => {
    if (!activated || !videoId || !mountRef.current) return;

    let cancelled = false;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !mountRef.current) return;

        playerRef.current = new YT.Player(mountRef.current, {
          videoId,
          // The -nocookie host avoids setting tracking cookies for students
          // who never interact with YouTube itself.
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            // controls:0 + disablekb:1 hand the entire UI to us.
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            playsinline: 1,
            fs: 0,
            autoplay: autoPlay && !dataSaverMode ? 1 : 0,
            mute: muted ? 1 : 0,
            start: resolvedStart || 0,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setReady(true);
              setDuration(event.target.getDuration());
              setRate(event.target.getPlaybackRate());
              setIsMuted(event.target.isMuted());

              // A chapter tapped while the player was still a poster.
              const pending = pendingSeekRef.current;
              if (pending !== null) {
                pendingSeekRef.current = null;
                pendingPlayRef.current = false;
                event.target.seekTo(pending, true);
                setCurrentTime(pending);
                event.target.playVideo();
                return;
              }

              if (pendingPlayRef.current || (autoPlay && !dataSaverMode)) {
                pendingPlayRef.current = false;
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;
              setBuffering(state === YT_STATE.BUFFERING);

              if (state === YT_STATE.PLAYING) {
                setIsPlaying(true);
                setDuration(event.target.getDuration());
              } else if (state === YT_STATE.PAUSED) {
                setIsPlaying(false);
              } else if (state === YT_STATE.ENDED) {
                setIsPlaying(false);
                if (loop) {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                } else {
                  onEnded?.();
                }
              }
            },
            onError: () => {
              if (cancelled) return;
              setError('This video is unavailable or blocked from embedding.');
            },
          },
        });
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        /* Already gone if the iframe was torn down first. */
      }
      playerRef.current = null;
      setReady(false);
      setIsPlaying(false);
    };
    // resolvedStart/muted/autoPlay are read once at construction on purpose:
    // changing them should not rebuild a player the student is watching.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activated, videoId]);

  // Let the parent react to playback without owning the state.
  useEffect(() => {
    onPlayStateChange?.(isPlaying);
  }, [isPlaying, onPlayStateChange]);

  /* -------------------------------------------------------------------- */
  /* Progress polling                                                      */
  /* -------------------------------------------------------------------- */

  useEffect(() => {
    if (!isPlaying || !ready) {
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    pollRef.current = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrentTime(player.getCurrentTime());
      // Live streams report 0 until the manifest settles, so keep re-reading.
      const total = player.getDuration();
      if (total && total !== duration) setDuration(total);
    }, 250);

    return () => {
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [isPlaying, ready, duration]);

  /* -------------------------------------------------------------------- */
  /* Controls auto-hide                                                    */
  /* -------------------------------------------------------------------- */

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    // Keep the bar up while the speed menu is open, or it closes under the
    // student's finger mid-choice.
    if (!isPlaying || speedMenuOpen) return;
    hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), CONTROL_HIDE_DELAY);
  }, [isPlaying, speedMenuOpen]);

  useEffect(() => {
    revealControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [revealControls]);

  useEffect(
    () => () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    },
    []
  );

  /* -------------------------------------------------------------------- */
  /* Fullscreen                                                            */
  /* -------------------------------------------------------------------- */

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      // iOS Safari on iPhone still lacks Element.requestFullscreen.
      node.requestFullscreen?.().catch(() => {});
    }
  }, []);

  /* -------------------------------------------------------------------- */
  /* Commands                                                              */
  /* -------------------------------------------------------------------- */

  const showBurst = useCallback(
    (playing: boolean) => {
      if (reducedMotion) return;
      setBurst((prev) => ({ key: (prev?.key ?? 0) + 1, playing }));
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = window.setTimeout(() => setBurst(null), 640);
    },
    [reducedMotion]
  );

  const togglePlay = useCallback(() => {
    // First interaction on a lazily-mounted player: build it, and let onReady
    // start playback rather than calling playVideo on a player that is absent.
    if (!activated) {
      pendingPlayRef.current = true;
      setActivated(true);
      showBurst(true);
      return;
    }
    const player = playerRef.current;
    if (!player) return;

    if (isPlaying) {
      player.pauseVideo();
      showBurst(false);
    } else {
      player.playVideo();
      showBurst(true);
    }
    revealControls();
  }, [activated, isPlaying, revealControls, showBurst]);

  const seekTo = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) return;
    const total = player.getDuration() || 0;
    const clamped = Math.min(Math.max(seconds, 0), total);
    player.seekTo(clamped, true);
    setCurrentTime(clamped);
  }, []);

  const skip = useCallback(
    (delta: number) => {
      const player = playerRef.current;
      if (!player) return;
      seekTo(player.getCurrentTime() + delta);
      revealControls();
    },
    [seekTo, revealControls]
  );

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (player.isMuted()) {
      player.unMute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
    revealControls();
  }, [revealControls]);

  const changeRate = useCallback(
    (next: number) => {
      playerRef.current?.setPlaybackRate(next);
      setRate(next);
      setSpeedMenuOpen(false);
      revealControls();
    },
    [revealControls]
  );

  const restart = useCallback(() => {
    seekTo(0);
    playerRef.current?.playVideo();
    revealControls();
  }, [seekTo, revealControls]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        // Mirrors togglePlay's lazy-mount path: if the player does not exist
        // yet, activating it is the play command — onReady picks it up.
        if (!activated) {
          pendingPlayRef.current = true;
          setActivated(true);
          return;
        }
        playerRef.current?.playVideo();
      },
      pause: () => playerRef.current?.pauseVideo(),
      toggle: togglePlay,
      seekTo: (seconds: number) => {
        if (!activated) {
          // Remember where to start, then let the player mount there.
          pendingSeekRef.current = seconds;
          setActivated(true);
          return;
        }
        seekTo(seconds);
        playerRef.current?.playVideo();
      },
      setMuted: (next: boolean) => {
        const player = playerRef.current;
        if (!player) return;
        if (next) player.mute();
        else player.unMute();
        setIsMuted(next);
      },
      setRate: changeRate,
      isPlaying: () => isPlaying,
    }),
    [activated, changeRate, isPlaying, seekTo, togglePlay]
  );

  /* -------------------------------------------------------------------- */
  /* Keyboard                                                              */
  /* -------------------------------------------------------------------- */

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Let the seek slider own its own arrow keys.
    if ((event.target as HTMLElement).tagName === 'INPUT') return;

    switch (event.key) {
      case ' ':
      case 'k':
      case 'K':
        event.preventDefault();
        togglePlay();
        break;
      case 'ArrowRight':
        event.preventDefault();
        skip(5);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        skip(-5);
        break;
      case 'j':
      case 'J':
        event.preventDefault();
        skip(-10);
        break;
      case 'l':
      case 'L':
        event.preventDefault();
        skip(10);
        break;
      case 'm':
      case 'M':
        event.preventDefault();
        toggleMute();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        toggleFullscreen();
        break;
      case '>': {
        event.preventDefault();
        const idx = PLAYBACK_RATES.indexOf(rate as (typeof PLAYBACK_RATES)[number]);
        changeRate(PLAYBACK_RATES[Math.min(idx + 1, PLAYBACK_RATES.length - 1)]);
        break;
      }
      case '<': {
        event.preventDefault();
        const idx = PLAYBACK_RATES.indexOf(rate as (typeof PLAYBACK_RATES)[number]);
        changeRate(PLAYBACK_RATES[Math.max(idx - 1, 0)]);
        break;
      }
      case 'Escape':
        if (speedMenuOpen) {
          event.preventDefault();
          setSpeedMenuOpen(false);
        }
        break;
      default:
        break;
    }
  };

  /* -------------------------------------------------------------------- */
  /* Render                                                                */
  /* -------------------------------------------------------------------- */

  if (!videoId) {
    return (
      <div
        className={`${aspectClass} ${className} rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-center px-4`}
      >
        <AlertTriangle className="w-6 h-6 text-amber-500" />
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
          Not a recognised YouTube link
        </p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 break-all">{source}</p>
      </div>
    );
  }

  const posterUrl = poster ?? youTubeThumbnail(videoId, dataSaverMode ? 'medium' : 'max');
  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const controlBtn = `flex items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
    highContrast ? 'text-white hover:bg-white/25' : 'text-white hover:bg-white/20'
  }`;

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={`Video player: ${title}`}
      // Marks the player's subtree so hosts with their own window-level key
      // handlers (EduReels) can defer to the player when it has focus.
      data-optima-player="true"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={revealControls}
      onMouseLeave={() => isPlaying && !speedMenuOpen && setControlsVisible(false)}
      className={`relative ${aspectClass} ${className} overflow-hidden bg-black select-none group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        aspect === 'fill' ? '' : 'rounded-xl'
      }`}
    >
      {/* The YouTube surface. pointer-events-none keeps every click ours. */}
      {activated && (
        <div className="absolute inset-0 pointer-events-none">
          <div ref={mountRef} className="w-full h-full" />
        </div>
      )}

      {/* Poster / first-play state */}
      {!activated && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 w-full h-full group/poster focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          aria-label={`Play ${title}`}
        >
          <img
            src={posterUrl}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover/poster:scale-[1.03]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-16 h-16 rounded-full bg-white/95 text-slate-900 flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover/poster:scale-110">
              <Play className="w-7 h-7 ml-0.5" fill="currentColor" />
            </span>
          </span>
          {dataSaverMode && (
            <span className="absolute top-2 left-2 px-2 py-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold">
              Data Saver — tap to load
            </span>
          )}
        </button>
      )}

      {/* Click surface for tap-to-pause once the player exists */}
      {activated && (
        <button
          type="button"
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none"
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          tabIndex={-1}
        />
      )}

      {/* Centre-screen burst on every play/pause toggle */}
      {burst && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            key={burst.key}
            className="animate-player-burst w-20 h-20 rounded-full bg-black/55 backdrop-blur-sm flex items-center justify-center"
          >
            {burst.playing ? (
              <Play className="w-9 h-9 text-white ml-1" fill="currentColor" />
            ) : (
              <Pause className="w-9 h-9 text-white" fill="currentColor" />
            )}
          </div>
        </div>
      )}

      {/* Buffering spinner */}
      {activated && (buffering || !ready) && !error && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Loader2 className="w-8 h-8 text-white/90 animate-spin" />
        </div>
      )}

      {/* Load / playback failure */}
      {error && (
        <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center gap-2 px-6 text-center">
          <AlertTriangle className="w-7 h-7 text-amber-400" />
          <p className="text-xs font-bold text-white">{error}</p>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer noopener"
            className="text-[11px] font-bold text-indigo-300 underline hover:text-indigo-200"
          >
            Open on YouTube instead
          </a>
        </div>
      )}

      {/* ===== Control bar ===== */}
      {activated && !error && (
        <div
          className={`absolute inset-x-0 bottom-0 z-20 px-2.5 pb-2 pt-8 bg-gradient-to-t from-black/85 via-black/50 to-transparent transition-opacity duration-300 ${
            controlsVisible || speedMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onMouseEnter={revealControls}
        >
          {/* Seek */}
          <div className="flex items-center gap-2 mb-1">
            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={0.5}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seekTo(Number(e.target.value))}
              onMouseDown={revealControls}
              aria-label={`Seek. ${formatTimecode(currentTime)} of ${formatTimecode(duration)}`}
              className="flex-1 h-1.5 appearance-none rounded-full cursor-pointer accent-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              style={{
                background: `linear-gradient(to right, rgb(99 102 241) ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
              }}
            />
            <span className="text-[10px] font-mono font-bold text-white/90 tabular-nums shrink-0">
              {formatTimecode(currentTime)} / {formatTimecode(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button type="button" onClick={togglePlay} className={`${controlBtn} w-9 h-9`}
              aria-label={isPlaying ? 'Pause' : 'Play'} title={isPlaying ? 'Pause (k)' : 'Play (k)'}>
              {isPlaying ? <Pause className="w-4 h-4" fill="currentColor" /> : <Play className="w-4 h-4 ml-0.5" fill="currentColor" />}
            </button>

            <button type="button" onClick={restart} className={`${controlBtn} w-8 h-8`}
              aria-label="Restart from the beginning" title="Restart">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button type="button" onClick={toggleMute} className={`${controlBtn} w-8 h-8`}
              aria-label={isMuted ? 'Unmute' : 'Mute'} aria-pressed={isMuted} title={isMuted ? 'Unmute (m)' : 'Mute (m)'}>
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <div className="flex-1" />

            {/* Playback speed */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSpeedMenuOpen((prev) => !prev);
                  revealControls();
                }}
                className={`${controlBtn} h-8 px-2 gap-1`}
                aria-label={`Playback speed, currently ${rate} times`}
                aria-haspopup="menu"
                aria-expanded={speedMenuOpen}
                aria-controls={speedMenuId}
                title="Playback speed"
              >
                <Gauge className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold tabular-nums">{rate}x</span>
              </button>

              {speedMenuOpen && (
                <div
                  id={speedMenuId}
                  role="menu"
                  aria-label="Playback speed"
                  className="absolute bottom-full right-0 mb-2 w-28 py-1 rounded-xl bg-slate-900/97 backdrop-blur border border-white/15 shadow-2xl"
                >
                  <p className="px-2.5 pb-1 text-[9px] font-bold uppercase tracking-widest text-white/45">
                    Speed
                  </p>
                  {PLAYBACK_RATES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="menuitemradio"
                      aria-checked={rate === option}
                      onClick={() => changeRate(option)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-bold transition-colors focus:outline-none focus-visible:bg-white/15 ${
                        rate === option ? 'text-indigo-300' : 'text-white/85 hover:bg-white/10'
                      }`}
                    >
                      <span>{option === 1 ? 'Normal' : `${option}x`}</span>
                      {rate === option && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" onClick={toggleFullscreen} className={`${controlBtn} w-8 h-8`}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'} title="Full screen (f)">
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Screen-reader status. aria-live keeps non-visual users informed of a
          state change they triggered but cannot see. */}
      <p className="sr-only" aria-live="polite">
        {error
          ? error
          : !activated
            ? `${title}. Ready to play.`
            : isPlaying
              ? `Playing at ${rate} times speed.`
              : ready
                ? 'Paused.'
                : 'Loading video.'}
      </p>
    </div>
  );
});
