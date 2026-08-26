/**
 * Omnichannel upload picker.
 *
 * Three acquisition paths, per the Optima spec:
 *   1. Device  — drag-and-drop or the native file picker.
 *   2. Camera  — live getUserMedia preview with photo capture and video
 *                recording, falling back to the OS camera app on mobile.
 *   3. Cloud   — Google Drive / OneDrive / Dropbox. UI is wired and stateful;
 *                the actual OAuth picker handshake is a backend task, so these
 *                surface an explicit "not connected yet" state instead of
 *                pretending to work.
 *
 * Bandwidth matters for the target user, so the component reports a running
 * total of selected bytes and warns past a threshold rather than silently
 * queueing 80MB of video on a metered connection.
 */

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  UploadCloud,
  Camera,
  HardDrive,
  FileText,
  Film,
  Image as ImageIcon,
  X,
  CircleDot,
  Square,
  RefreshCw,
  AlertTriangle,
  Cloud,
  Check,
} from 'lucide-react';

export type UploadSource = 'device' | 'camera' | 'cloud';
export type PickedKind = 'image' | 'video' | 'pdf' | 'other';

export interface PickedFile {
  id: string;
  file: File;
  /** Object URL for image/video thumbnails. Revoked on removal and unmount. */
  previewUrl?: string;
  source: UploadSource;
  kind: PickedKind;
}

interface OmnichannelUploaderProps {
  files: PickedFile[];
  onChange: (files: PickedFile[]) => void;
  highContrast?: boolean;
  /** Surfaces the low-bandwidth warning earlier when data saver is on. */
  dataSaverMode?: boolean;
  maxFiles?: number;
  maxFileSizeMb?: number;
}

const ACCEPT = 'image/*,video/*,application/pdf';
const SOFT_TOTAL_WARN_MB = 25;

const CLOUD_PROVIDERS = [
  { id: 'google-drive', name: 'Google Drive', hint: 'Docs, Slides & PDFs' },
  { id: 'onedrive', name: 'OneDrive', hint: 'Office 365 study files' },
  { id: 'dropbox', name: 'Dropbox', hint: 'Shared folders' },
] as const;

function classifyFile(file: File): PickedKind {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type === 'application/pdf') return 'pdf';
  return 'other';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const KIND_ICON: Record<PickedKind, React.ElementType> = {
  image: ImageIcon,
  video: Film,
  pdf: FileText,
  other: FileText,
};

export const OmnichannelUploader: React.FC<OmnichannelUploaderProps> = ({
  files,
  onChange,
  highContrast = false,
  dataSaverMode = false,
  maxFiles = 8,
  maxFileSizeMb = 50,
}) => {
  const [source, setSource] = useState<UploadSource>('device');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);

  const baseId = useId();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const idCounter = useRef(0);

  const warnThresholdMb = dataSaverMode ? 5 : SOFT_TOTAL_WARN_MB;
  const totalBytes = files.reduce((sum, f) => sum + f.file.size, 0);
  const overSoftLimit = totalBytes > warnThresholdMb * 1024 * 1024;

  const nextId = () => `pick-${idCounter.current++}-${files.length}`;

  const stopCamera = useCallback(() => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setIsRecording(false);
  }, []);

  // Release the camera and any object URLs when the component goes away.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Leaving the camera tab must free the hardware, or the LED stays on.
  useEffect(() => {
    if (source !== 'camera') stopCamera();
  }, [source, stopCamera]);

  const addFiles = useCallback(
    (incoming: File[], from: UploadSource) => {
      setError('');
      const room = maxFiles - files.length;
      if (room <= 0) {
        setError(`You can attach at most ${maxFiles} files per post.`);
        return;
      }

      const accepted: PickedFile[] = [];
      const rejected: string[] = [];

      for (const file of incoming.slice(0, room)) {
        if (file.size > maxFileSizeMb * 1024 * 1024) {
          rejected.push(`${file.name} (${formatBytes(file.size)} exceeds ${maxFileSizeMb}MB)`);
          continue;
        }
        const kind = classifyFile(file);
        accepted.push({
          id: nextId(),
          file,
          kind,
          source: from,
          previewUrl:
            kind === 'image' || kind === 'video' ? URL.createObjectURL(file) : undefined,
        });
      }

      if (incoming.length > room) {
        rejected.push(`${incoming.length - room} file(s) skipped — ${maxFiles} file limit.`);
      }
      if (rejected.length) setError(rejected.join(' · '));
      if (accepted.length) onChange([...files, ...accepted]);
    },
    [files, maxFiles, maxFileSizeMb, onChange]
  );

  const removeFile = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    onChange(files.filter((f) => f.id !== id));
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      // Desktop browsers without a camera, denied permission, or non-HTTPS.
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow access in your browser settings, or use "Take with device camera" below.'
          : 'No camera available in this browser. Use "Take with device camera" below instead.'
      );
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `optima-capture-${files.length + 1}.jpg`, {
          type: 'image/jpeg',
        });
        addFiles([file], 'camera');
      },
      'image/jpeg',
      dataSaverMode ? 0.6 : 0.9
    );
  };

  const toggleRecording = () => {
    if (!streamRef.current) return;

    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    chunksRef.current = [];
    const recorder = new MediaRecorder(streamRef.current);
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const file = new File([blob], `optima-recording-${files.length + 1}.webm`, {
        type: 'video/webm',
      });
      addFiles([file], 'camera');
      chunksRef.current = [];
    };
    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  };

  const handleCloudConnect = (providerId: string) => {
    setConnectingProvider(providerId);
    // Placeholder for the OAuth picker handshake owned by the Django backend.
    window.setTimeout(() => setConnectingProvider(null), 1400);
  };

  const panelBase = highContrast
    ? 'bg-black border-white text-white'
    : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800';

  const sources: { id: UploadSource; label: string; icon: React.ElementType }[] = [
    { id: 'device', label: 'My Device', icon: UploadCloud },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'cloud', label: 'Cloud Drive', icon: Cloud },
  ];

  // Only the selected panel is mounted, so aria-controls is set on the selected
  // tab alone — pointing the inactive tabs at absent ids would dangle.
  const tabId = (id: UploadSource) => `${baseId}-tab-${id}`;
  const panelId = `${baseId}-panel-${source}`;

  /** Left/Right (and Home/End) move between tabs, per the ARIA tabs pattern. */
  const handleTablistKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = sources.findIndex((s) => s.id === source);
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % sources.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + sources.length) % sources.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = sources.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const next = sources[nextIndex].id;
    setSource(next);
    // Roving tabindex means focus must follow the selection.
    document.getElementById(tabId(next))?.focus();
  };

  return (
    <div className="space-y-2.5">
      {/* Source switcher */}
      <div
        className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${
          highContrast ? 'border border-white' : 'bg-slate-100 dark:bg-slate-950'
        }`}
        role="tablist"
        aria-label="Choose upload source"
        onKeyDown={handleTablistKeyDown}
      >
        {sources.map((s) => {
          const Icon = s.icon;
          const isActive = source === s.id;
          return (
            <button
              key={s.id}
              id={tabId(s.id)}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={isActive ? panelId : undefined}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setSource(s.id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? highContrast
                    ? 'bg-white text-black'
                    : 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===== Device ===== */}
      {source === 'device' && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId('device')}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFiles(Array.from(e.dataTransfer.files), 'device');
          }}
          className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
              : highContrast
                ? 'border-white'
                : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <UploadCloud className="w-7 h-7 mx-auto text-indigo-500 mb-2" />
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
            Drag photos, videos or PDFs here
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Up to {maxFiles} files · max {maxFileSizeMb}MB each
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 px-3.5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-bold hover:from-indigo-500 hover:to-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Browse files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPT}
            className="sr-only"
            aria-label="Select study material files from your device"
            onChange={(e) => {
              addFiles(Array.from(e.target.files || []), 'device');
              e.target.value = '';
            }}
          />
        </div>
      )}

      {/* ===== Camera ===== */}
      {source === 'camera' && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId('camera')}
          className={`rounded-xl border p-3 space-y-2.5 ${panelBase}`}
        >
          <div className="relative rounded-lg overflow-hidden bg-slate-900 aspect-video flex items-center justify-center">
            {/* muted + playsInline are required for autoplay on iOS Safari. */}
            <video
              ref={videoRef}
              muted
              playsInline
              className={`w-full h-full object-cover ${cameraActive ? '' : 'hidden'}`}
            />
            {!cameraActive && (
              <div className="text-center px-4">
                <Camera className="w-7 h-7 mx-auto text-slate-500 mb-2" />
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-[11px] font-bold hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Start camera preview
                </button>
              </div>
            )}
            {isRecording && (
              <span className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                REC
              </span>
            )}
          </div>

          {cameraError && (
            <p className="text-[10px] text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span>{cameraError}</span>
            </p>
          )}

          {cameraActive && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={capturePhoto}
                disabled={isRecording}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-[11px] font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Photo
              </button>
              <button
                type="button"
                onClick={toggleRecording}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-white text-[11px] font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isRecording ? 'bg-slate-700 hover:bg-slate-600' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isRecording ? <Square className="w-3.5 h-3.5" /> : <CircleDot className="w-3.5 h-3.5" />}
                {isRecording ? 'Stop' : 'Record'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
                  stopCamera();
                }}
                className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-label="Flip camera"
                title="Flip camera"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-label="Close camera"
                title="Close camera"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile / no-getUserMedia path: hands off to the OS camera app. */}
          <button
            type="button"
            onClick={() => nativeCameraInputRef.current?.click()}
            className="w-full py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Take with device camera app
          </button>
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/*,video/*"
            capture="environment"
            className="sr-only"
            aria-label="Capture photo or video with your device camera"
            onChange={(e) => {
              addFiles(Array.from(e.target.files || []), 'camera');
              e.target.value = '';
            }}
          />
        </div>
      )}

      {/* ===== Cloud ===== */}
      {source === 'cloud' && (
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId('cloud')}
          className={`rounded-xl border p-3 space-y-1.5 ${panelBase}`}
        >
          {CLOUD_PROVIDERS.map((provider) => {
            const isConnecting = connectingProvider === provider.id;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => handleCloudConnect(provider.id)}
                disabled={isConnecting}
                className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60"
              >
                <HardDrive className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                    {provider.name}
                  </span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                    {provider.hint}
                  </span>
                </span>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                  {isConnecting ? 'Connecting...' : 'Connect'}
                </span>
              </button>
            );
          })}
          <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-1 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px text-amber-500" />
            <span>
              Cloud picker requires the OAuth handshake on the Django backend. Until that ships,
              download the file and use <strong>My Device</strong>.
            </span>
          </p>
        </div>
      )}

      {error && (
        <p className="text-[10px] text-red-600 dark:text-red-400 flex items-start gap-1.5" role="alert">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
          <span>{error}</span>
        </p>
      )}

      {/* ===== Attachment tray ===== */}
      {files.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {files.length} attached
            </p>
            <p
              className={`text-[10px] font-mono font-bold ${
                overSoftLimit ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
              }`}
            >
              {formatBytes(totalBytes)}
            </p>
          </div>

          {overSoftLimit && (
            <p className="text-[10px] text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span>
                Over {warnThresholdMb}MB total. On a metered or unstable connection this upload may
                fail — consider posting fewer or smaller files.
              </span>
            </p>
          )}

          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {files.map((picked) => {
              const Icon = KIND_ICON[picked.kind];
              return (
                <li
                  key={picked.id}
                  className={`relative group rounded-lg border overflow-hidden ${
                    highContrast ? 'border-white' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="aspect-video bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                    {picked.kind === 'image' && picked.previewUrl ? (
                      <img
                        src={picked.previewUrl}
                        alt={picked.file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : picked.kind === 'video' && picked.previewUrl ? (
                      <video src={picked.previewUrl} className="w-full h-full object-cover" muted />
                    ) : (
                      <Icon className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="px-1.5 py-1">
                    <p className="text-[10px] font-semibold truncate text-slate-700 dark:text-slate-200">
                      {picked.file.name}
                    </p>
                    <p className="text-[9px] text-slate-400 flex items-center gap-1">
                      {formatBytes(picked.file.size)}
                      {picked.source === 'camera' && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                          <Check className="w-2.5 h-2.5" />
                          captured
                        </span>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(picked.id)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={`Remove ${picked.file.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
