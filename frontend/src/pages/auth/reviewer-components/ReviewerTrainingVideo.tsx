import React, { useEffect, useState, useRef } from "react";
import { CircularProgress } from "@mui/material";
import { PlayCircle, Maximize, CheckCircle, Play, Pause, Volume2, VolumeX } from "lucide-react";
import { callAPI } from "../../../config/AxiosInstance";
import { useAlert } from "../../../components/common/AlertContextScreen";
import { useTranslation } from "react-i18next";

interface Props {
    completed: boolean;
    onComplete: () => void | Promise<void>;
}

const ReviewerTrainingVideo: React.FC<Props> = ({ completed, onComplete }) => {
    const { showAlert } = useAlert();
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isVideoEnded, setIsVideoEnded] = useState(completed);
    const videoRef = useRef<HTMLVideoElement>(null);
    const { t } = useTranslation();

    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showControls, setShowControls] = useState(false);
    const controlsTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        fetchVideoConfig();
    }, []);

    const fetchVideoConfig = async () => {
        try {
            const response = await callAPI<any>("GET", "/reviewer-config/video");
            if (response.data && response.data.trainingVideoUrl) {
                setVideoUrl(response.data.trainingVideoUrl);
            }
        } catch (error: any) {
            if (error?.response?.status !== 404) {
                console.error("Error fetching video config", error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVideoEnd = () => {
        setIsVideoEnded(true);
        setIsPlaying(false);
    };

    const togglePlay = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (videoRef.current) {
            videoRef.current.volume = newVolume;
            setIsMuted(newVolume === 0);
        }
    };

    const toggleMute = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (videoRef.current) {
            const newMuted = !isMuted;
            videoRef.current.muted = newMuted;
            setIsMuted(newMuted);
            if (newMuted) {
                setVolume(0);
            } else {
                setVolume(1);
                videoRef.current.volume = 1;
            }
        }
    };

    const changePlaybackRate = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newRate = parseFloat(e.target.value);
        setPlaybackRate(newRate);
        if (videoRef.current) {
            videoRef.current.playbackRate = newRate;
        }
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = window.setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 2000);
    };

    const handleMouseLeave = () => {
        if (isPlaying) setShowControls(false);
    };

    const toggleFullscreen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (videoRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                videoRef.current.requestFullscreen();
            }
        }
    };

    const handleComplete = async () => {
        if (isVideoEnded || completed) {
            setIsSubmitting(true);
            try {
                await onComplete();
            } finally {
                setIsSubmitting(false);
            }
        } else {
            showAlert(t('reviewerRegistration.video.warning'), "warning");
        }
    };

    if (isLoading) {
        return <div className="flex justify-center p-8"><CircularProgress sx={{ color: '#7B1E4A' }} /></div>;
    }

    if (!videoUrl) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] text-[#475569]">
                <p className="mb-4 text-center text-sm">{t('reviewerRegistration.video.unavailable')}</p>
                <button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-[#7B1E4A] hover:bg-[#63173B] text-white rounded-[4px] text-sm font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                    {isSubmitting && <CircularProgress size={16} color="inherit" />}
                    {t('reviewerRegistration.video.proceedBtn')}
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-5 py-2">
            <div
                role="button"
                tabIndex={0}
                className="bg-[#0F172A] rounded-[4px] overflow-hidden relative aspect-video flex items-center justify-center cursor-pointer group border border-[#E5E7EB]"
                onClick={togglePlay}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        togglePlay();
                    }
                }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                <video
                    ref={videoRef}
                    src={videoUrl}
                    className="w-full h-full object-cover"
                    onEnded={handleVideoEnd}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onContextMenu={(e) => e.preventDefault()}
                    disablePictureInPicture
                    controlsList="nodownload nofullscreen noremoteplayback"
                />

                {/* Center play button when paused */}
                {!isPlaying && (
                    <div className="absolute inset-0 bg-[#0F172A]/45 flex items-center justify-center pointer-events-none">
                        <div className="w-16 h-16 bg-[#7B1E4A] rounded-full flex items-center justify-center text-white transform group-hover:scale-105 transition-transform border border-white/25">
                            <PlayCircle size={32} className="ml-0.5" />
                        </div>
                    </div>
                )}

                {/* Custom Control Bar */}
                <div
                    role="presentation"
                    className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/50 to-transparent flex items-center justify-between gap-4 transition-opacity duration-300 ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center gap-4 text-white">
                        <button onClick={togglePlay} className="hover:text-[#F3D6E4] transition-colors cursor-pointer">
                            {isPlaying ? <Pause size={22} /> : <Play size={22} />}
                        </button>

                        <div className="flex items-center gap-2 group/volume">
                            <button onClick={toggleMute} className="hover:text-[#F3D6E4] transition-colors cursor-pointer">
                                {isMuted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={volume}
                                onChange={handleVolumeChange}
                                className="w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300 accent-[#7B1E4A]"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-white">
                        <select
                            value={playbackRate}
                            onChange={changePlaybackRate}
                            className="bg-[#0F172A]/85 border border-white/25 rounded-[4px] px-2.5 py-1 text-xs font-semibold text-white outline-none cursor-pointer"
                        >
                            <option value={0.5} className="bg-[#0F172A] text-white">0.5x</option>
                            <option value={1} className="bg-[#0F172A] text-white">1x</option>
                            <option value={1.25} className="bg-[#0F172A] text-white">1.25x</option>
                            <option value={1.5} className="bg-[#0F172A] text-white">1.5x</option>
                            <option value={2} className="bg-[#0F172A] text-white">2x</option>
                        </select>
                        <button onClick={toggleFullscreen} className="hover:text-[#F3D6E4] transition-colors cursor-pointer">
                            <Maximize size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-sm font-medium">
                    {isVideoEnded ? (
                        <span className="text-emerald-700 flex items-center gap-1.5 font-semibold">
                            <CheckCircle size={16} /> {t('reviewerRegistration.video.completed')}
                        </span>
                    ) : (
                        <span className="text-[#64748B]">
                            {t('reviewerRegistration.video.required')}
                        </span>
                    )}
                </p>
                <button
                    onClick={handleComplete}
                    disabled={!isVideoEnded || isSubmitting}
                    className={`px-7 py-2.5 rounded-[4px] text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                        isVideoEnded
                            ? "bg-[#7B1E4A] hover:bg-[#63173B] text-white cursor-pointer"
                            : "bg-[#F1F5F9] text-[#94A3B8] border border-[#E5E7EB] cursor-not-allowed"
                    }`}
                >
                    {isSubmitting && <CircularProgress size={16} color="inherit" />}
                    {t('reviewerRegistration.video.proceedBtn')}
                </button>
            </div>
        </div>
    );
};

export default ReviewerTrainingVideo;
