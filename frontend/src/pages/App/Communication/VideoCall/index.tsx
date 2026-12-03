
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import api from "../../../../utils/api-handler.util";
import socket from "../../../../config/socket.config";

type CallStatus =
    | "idle"
    | "calling"
    | "incoming"
    | "connecting"
    | "connected"
    | "ended";

interface User {
    _id: string;
    fullname: string;
    profileImg?: string;
}

interface SignalUser {
    _id: string;
    fullname?: string;
    profileImg?: string;
    socketId?: string;
}

interface SignalPayload {
    from: SignalUser | string;
    offer?: RTCSessionDescriptionInit;
    answer?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
    type?: string;
}

interface NavigationState {
    user?: User;
}

const getSessionUser = (): User | null => {
    try {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
};

const VideoCall = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();

    const navigationState = location.state as NavigationState | null;
    const navigatedUser = navigationState?.user;
    const currentUser = getSessionUser();

    const [remoteUser, setRemoteUser] = useState<User>({
        _id: navigatedUser?._id || id || "",
        fullname: navigatedUser?.fullname || "Remote User",
        profileImg: navigatedUser?.profileImg || "",
    });

    const [callStatus, setCallStatus] = useState<CallStatus>("idle");
    const [loading, setLoading] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isRemoteVideoReady, setIsRemoteVideoReady] = useState(false);
    const [callDuration, setCallDuration] = useState(0);

    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);

    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const remoteStreamRef = useRef<MediaStream | null>(null);
    const screenStreamRef = useRef<MediaStream | null>(null);

    const videoSenderRef = useRef<RTCRtpSender | null>(null);
    const cameraWasOnRef = useRef(true);
    const remotePeerIdRef = useRef<string>("");
    const incomingOfferRef = useRef<RTCSessionDescriptionInit | null>(null);

    const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
    const callStartedRef = useRef(false);

    useEffect(() => {
        if (navigatedUser) {
            setRemoteUser({
                _id: navigatedUser._id,
                fullname: navigatedUser.fullname,
                profileImg: navigatedUser.profileImg || "",
            });
        }
    }, [navigatedUser]);

    // TURN / STUN SERVERS
    const getIceServers = async (): Promise<RTCIceServer[]> => {
        try {
            const response = await api.get("/api/twilio/turn-server");

            const iceServers =
                response.data?.iceServers ||
                response.data?.data?.iceServers;

            if (iceServers?.length) {
                return iceServers;
            }
        } catch (error) {
            console.error("TURN server error:", error);
        }

        // STUN fallback. Production calls should use TURN as well.
        return [
            {
                urls: "stun:stun.l.google.com:19302",
            },
        ];
    };

    // GET LOCAL CAMERA + MICROPHONE
    const getLocalStream = async () => {
        if (localStreamRef.current) {
            return localStreamRef.current;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: {
                facingMode: "user",
                width: { ideal: 1280 },
                height: { ideal: 720 },
            },
        });

        localStreamRef.current = stream;

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
        }

        return stream;
    };

    // CREATE WEBRTC CONNECTION
    const createPeerConnection = async () => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current;
        }

        const iceServers = await getIceServers();

        const peer = new RTCPeerConnection({
            iceServers,
        });

        peerConnectionRef.current = peer;

        const localStream = await getLocalStream();

        // Add microphone track.
        localStream.getAudioTracks().forEach((track) => {
            peer.addTrack(track, localStream);
        });

        // Create one video sender. Camera and screen share will use
        // this same sender through replaceTrack().
        const videoTransceiver = peer.addTransceiver("video", {
            direction: "sendrecv",
        });

        videoSenderRef.current = videoTransceiver.sender;

        const cameraTrack = localStream.getVideoTracks()[0];

        if (cameraTrack) {
            await videoTransceiver.sender.replaceTrack(cameraTrack);
        }

        // Remote audio/video stream.
        const remoteStream = new MediaStream();
        remoteStreamRef.current = remoteStream;

        peer.ontrack = (event) => {
            const track = event.track;
            const incomingStream = event.streams?.[0];

            // Prefer the stream supplied by WebRTC when available.
            if (incomingStream) {
                incomingStream.getTracks().forEach((incomingTrack) => {
                    if (
                        remoteStreamRef.current &&
                        !remoteStreamRef.current
                            .getTracks()
                            .some((item) => item.id === incomingTrack.id)
                    ) {
                        remoteStreamRef.current.addTrack(incomingTrack);
                    }
                });
            } else if (
                remoteStreamRef.current &&
                !remoteStreamRef.current.getTracks().some(
                    (item) => item.id === track.id
                )
            ) {
                remoteStreamRef.current.addTrack(track);
            }

            if (track.kind === "video") {
                track.onunmute = () => setIsRemoteVideoReady(true);
                track.onmute = () => setIsRemoteVideoReady(false);
                track.onended = () => setIsRemoteVideoReady(false);

                if (track.readyState === "live" && !track.muted) {
                    setIsRemoteVideoReady(true);
                }
            }

            if (remoteVideoRef.current && remoteStreamRef.current) {
                remoteVideoRef.current.srcObject = remoteStreamRef.current;
                void remoteVideoRef.current.play().catch((error) => {
                    console.warn("Remote media autoplay was blocked:", error);
                });
            }
        };

        // Send ICE candidates to the other user.
        peer.onicecandidate = (event) => {
            if (!event.candidate) return;

            const target = remotePeerIdRef.current || remoteUser._id;

            if (!target) return;

            socket.emit("candidate", {
                to: target,
                candidate: event.candidate.toJSON(),
            });
        };

        peer.onconnectionstatechange = () => {
            const state = peer.connectionState;

            if (state === "connected") {
                setCallStatus("connected");
                setLoading(false);
                callStartedRef.current = true;
            }

            // "disconnected" can be temporary (network handoff / Wi-Fi change).
            // End only when WebRTC reports a definitive failure or closure.
            if (state === "failed" || state === "closed") {
                setCallStatus("ended");
                setLoading(false);
            }
        };

        return peer;
    };

    // APPLY QUEUED ICE CANDIDATES
    const applyPendingCandidates = async (peer: RTCPeerConnection) => {
        if (!peer.remoteDescription) return;

        const candidates = [...pendingCandidatesRef.current];
        pendingCandidatesRef.current = [];

        for (const candidate of candidates) {
            try {
                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );
            } catch (error) {
                console.error("ICE candidate error:", error);
            }
        }
    };

    // CLEANUP
    const cleanupCall = useCallback(() => {
        screenStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        localStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        remoteStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        peerConnectionRef.current?.close();

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = null;
        }

        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
        }

        peerConnectionRef.current = null;
        localStreamRef.current = null;
        remoteStreamRef.current = null;
        screenStreamRef.current = null;
        videoSenderRef.current = null;

        remotePeerIdRef.current = "";
        incomingOfferRef.current = null;
        pendingCandidatesRef.current = [];

        setIsMuted(false);
        setIsVideoOn(true);
        setIsScreenSharing(false);
        setIsRemoteVideoReady(false);
        cameraWasOnRef.current = true;
        setLoading(false);
        setCallDuration(0);

        callStartedRef.current = false;
    }, []);

    // START OUTGOING CALL
    const handleStartCall = async () => {
        if (!remoteUser._id || !currentUser?._id) return;

        try {
            setLoading(true);
            setCallStatus("calling");
            remotePeerIdRef.current = remoteUser._id;

            const peer = await createPeerConnection();

            const offer = await peer.createOffer();
            await peer.setLocalDescription(offer);

            socket.emit("offer", {
                to: remoteUser._id,
                from: {
                    _id: currentUser._id,
                    fullname: currentUser.fullname,
                    profileImg: currentUser.profileImg,
                },
                offer,
                type: "video",
            });
        } catch (error) {
            console.error("Start video call error:", error);
            cleanupCall();
            setCallStatus("ended");
        }
    };

    // ACCEPT INCOMING CALL
    const handleAcceptCall = async () => {
        const offer = incomingOfferRef.current;

        if (!offer) return;

        try {
            setLoading(true);
            setCallStatus("connecting");

            const peer = await createPeerConnection();

            await peer.setRemoteDescription(
                new RTCSessionDescription(offer)
            );

            await applyPendingCandidates(peer);

            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);

            socket.emit("answer", {
                to: remotePeerIdRef.current,
                answer,
            });
        } catch (error) {
            console.error("Accept video call error:", error);
            cleanupCall();
            setCallStatus("ended");
        }
    };

    // END CALL
    const handleEndCall = () => {
        const target = remotePeerIdRef.current || remoteUser._id;

        if (target) {
            socket.emit("end", {
                to: target,
            });
        }

        cleanupCall();
        setCallStatus("ended");
    };

    // MICROPHONE MUTE / UNMUTE
    const handleMute = () => {
        const audioTracks = localStreamRef.current?.getAudioTracks();

        if (!audioTracks?.length) return;

        const nextMuted = !isMuted;

        audioTracks.forEach((track) => {
            track.enabled = !nextMuted;
        });

        setIsMuted(nextMuted);
    };

    // CAMERA ON / OFF
    const handleVideo = async () => {
        // Camera and screen sharing cannot be active together.
        if (isScreenSharing) return;

        const videoTrack = localStreamRef.current?.getVideoTracks()[0];

        if (!videoTrack) return;

        const nextVideoState = !isVideoOn;

        videoTrack.enabled = nextVideoState;
        setIsVideoOn(nextVideoState);
    };

    // START SCREEN SHARING
    const handleScreenShare = async () => {
        if (!videoSenderRef.current || !navigator.mediaDevices?.getDisplayMedia) {
            console.error("Screen sharing is not supported in this browser/context.");
            return;
        }

        try {
            cameraWasOnRef.current = isVideoOn;

            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    frameRate: { ideal: 30, max: 60 },
                },
                audio: false,
            });

            const displayTrack = displayStream.getVideoTracks()[0];

            if (!displayTrack) {
                displayStream.getTracks().forEach((track) => track.stop());
                return;
            }

            screenStreamRef.current = displayStream;

            // Replace the negotiated video sender; no renegotiation is needed.
            await videoSenderRef.current.replaceTrack(displayTrack);

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = displayStream;
                void localVideoRef.current.play().catch(() => undefined);
            }

            setIsScreenSharing(true);

            // The browser's native "Stop sharing" control also restores the camera.
            displayTrack.onended = () => {
                void stopScreenShare();
            };
        } catch (error) {
            console.error("Screen sharing error:", error);
        }
    };

    // STOP SCREEN SHARING
    const stopScreenShare = async () => {
        const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
        const restoreCamera = cameraWasOnRef.current;

        try {
            if (videoSenderRef.current) {
                await videoSenderRef.current.replaceTrack(
                    cameraTrack && restoreCamera ? cameraTrack : null
                );
            }
        } catch (error) {
            console.error("Restore camera track error:", error);
        }

        screenStreamRef.current?.getTracks().forEach((track) => {
            track.onended = null;
            track.stop();
        });

        screenStreamRef.current = null;

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current || null;
        }

        if (cameraTrack) {
            cameraTrack.enabled = restoreCamera;
        }

        setIsScreenSharing(false);
        setIsVideoOn(restoreCamera);
    };

    // SOCKET SIGNALING EVENTS
    useEffect(() => {
        const handleOffer = (payload: SignalPayload) => {
            if (payload.type !== "video" || !payload.offer) return;

            const sender = payload.from;

            if (!sender || typeof sender !== "object" || !sender._id) {
                console.error("Invalid incoming video call payload:", payload);
                return;
            }

            remotePeerIdRef.current = sender._id;
            incomingOfferRef.current = payload.offer;

            setRemoteUser({
                _id: sender._id,
                fullname: sender.fullname || "Remote User",
                profileImg: sender.profileImg || "",
            });

            setCallStatus("incoming");
        };

        const handleAnswer = async (payload: SignalPayload) => {
            if (!payload.answer) return;

            try {
                // Existing backend forwards `from` as socket.id (string) for answers.
                // The remote user room ID is already stored when the call is started.
                const peer = peerConnectionRef.current;

                if (!peer) return;

                await peer.setRemoteDescription(
                    new RTCSessionDescription(payload.answer)
                );

                await applyPendingCandidates(peer);
                setCallStatus("connecting");
            } catch (error) {
                console.error("Handle answer error:", error);
            }
        };

        const handleCandidate = async (payload: SignalPayload) => {
            if (!payload.candidate) return;

            const peer = peerConnectionRef.current;

            if (!peer || !peer.remoteDescription) {
                pendingCandidatesRef.current.push(payload.candidate);
                return;
            }

            try {
                await peer.addIceCandidate(
                    new RTCIceCandidate(payload.candidate)
                );
            } catch (error) {
                console.error("Handle candidate error:", error);
            }
        };

        const handleRemoteEnd = () => {
            cleanupCall();
            setCallStatus("ended");
        };

        socket.on("offer", handleOffer);
        socket.on("answer", handleAnswer);
        socket.on("candidate", handleCandidate);
        socket.on("end", handleRemoteEnd);

        return () => {
            socket.off("offer", handleOffer);
            socket.off("answer", handleAnswer);
            socket.off("candidate", handleCandidate);
            socket.off("end", handleRemoteEnd);
        };
    }, [cleanupCall]);

    // CALL DURATION
    useEffect(() => {
        if (callStatus !== "connected") return;

        const interval = window.setInterval(() => {
            setCallDuration((previous) => previous + 1);
        }, 1000);

        return () => window.clearInterval(interval);
    }, [callStatus]);

    // COMPONENT UNMOUNT CLEANUP
    useEffect(() => {
        return () => {
            cleanupCall();
        };
    }, [cleanupCall]);

    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    const statusText = {
        idle: "Ready to Connect",
        calling: "Calling...",
        incoming: "Incoming Video Call",
        connecting: "Connecting...",
        connected: "Call Connected",
        ended: "Call Ended",
    }[callStatus];

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">

                {/* HEADER */}
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <img
                            src={
                                remoteUser.profileImg ||
                                "/assets/default-avatar.webp"
                            }
                            alt={remoteUser.fullname}
                            className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                        />

                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold capitalize text-slate-900 sm:text-base">
                                {remoteUser.fullname}
                            </p>
                            <p className="mt-1 text-xs font-medium text-slate-500">
                                {statusText}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                        <i className="ri-vidicon-line text-base" />
                        <span className="hidden sm:inline">Video Call</span>
                    </div>
                </div>

                {/* VIDEO CONTENT */}
                <div className="bg-gradient-to-b from-indigo-50/50 to-white p-4 sm:p-7">

                    <div className="mb-6 text-center">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 shadow-sm">
                            <span
                                className={`h-2 w-2 rounded-full ${callStatus === "connected"
                                    ? "animate-pulse bg-emerald-500"
                                    : callStatus === "ended"
                                        ? "bg-rose-500"
                                        : "animate-pulse bg-indigo-500"
                                    }`}
                            />
                            <span className="text-xs font-bold text-slate-600">
                                {statusText}
                            </span>
                        </div>

                        <p className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                            {callStatus === "connected"
                                ? formatDuration(callDuration)
                                : callStatus === "calling"
                                    ? "Calling Your Friend"
                                    : callStatus === "incoming"
                                        ? "Someone is Calling You"
                                        : callStatus === "ended"
                                            ? "Call Disconnected"
                                            : "Start a Video Conversation"}
                        </p>

                        <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                            {callStatus === "connected"
                                ? "Your video conversation is active."
                                : "Connect face-to-face with your friend."}
                        </p>
                    </div>

                    {/* VIDEO GRID */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        {/* REMOTE USER */}
                        <div className="relative min-h-72 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg sm:min-h-96">

                            <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="absolute inset-0 h-full w-full object-cover"
                            />

                            {!isRemoteVideoReady && (
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <img
                                    src={
                                        remoteUser.profileImg ||
                                        "/assets/default-avatar.webp"
                                    }
                                    alt={remoteUser.fullname}
                                    className="h-24 w-24 rounded-2xl object-cover opacity-80 sm:h-32 sm:w-32"
                                />

                                <p className="mt-4 max-w-[80%] truncate text-base font-bold capitalize text-white sm:text-lg">
                                    {remoteUser.fullname}
                                </p>

                                <p className="mt-2 text-xs text-indigo-200">
                                    {callStatus === "connected"
                                        ? "Connected"
                                        : "Waiting for connection"}
                                </p>
                            </div>
                            )}

                            <div className="absolute right-3 bottom-3 left-3">
                                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                                    <i className="ri-user-line" />
                                    <span className="max-w-36 truncate capitalize">
                                        {remoteUser.fullname}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* LOCAL USER */}
                        <div className="relative min-h-72 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg sm:min-h-96">

                            <video
                                ref={localVideoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`absolute inset-0 h-full w-full object-cover ${isVideoOn || isScreenSharing
                                    ? "block"
                                    : "hidden"
                                    }`}
                            />

                            {!isVideoOn && !isScreenSharing && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-indigo-950 to-indigo-900">
                                    <img
                                        src={
                                            currentUser?.profileImg ||
                                            "/assets/default-avatar.webp"
                                        }
                                        alt="You"
                                        className="h-24 w-24 rounded-2xl object-cover sm:h-32 sm:w-32"
                                    />

                                    <p className="mt-4 text-base font-bold text-white sm:text-lg">
                                        {currentUser?.fullname || "You"}
                                    </p>

                                    <p className="mt-2 text-xs text-indigo-200">
                                        Camera is Off
                                    </p>
                                </div>
                            )}

                            <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                                    <i className="ri-user-line" />
                                    <span>You</span>
                                </div>

                                {isScreenSharing && (
                                    <span className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">
                                        Sharing Screen
                                    </span>
                                )}

                                {isMuted && (
                                    <span className="rounded-lg bg-rose-500 px-3 py-2 text-xs font-bold text-white">
                                        <i className="ri-mic-off-line" />
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CALL CONTROLS */}
                    <div className="mx-auto mt-8 flex w-full max-w-2xl flex-col items-center">

                        <div className="mb-7 flex flex-wrap items-center justify-center gap-3 sm:gap-5">

                            {/* VIDEO */}
                            <button
                                type="button"
                                onClick={handleVideo}
                                disabled={
                                    callStatus !== "connected" ||
                                    isScreenSharing
                                }
                                className={`flex h-14 w-14 flex-col items-center justify-center rounded-2xl border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${!isVideoOn
                                    ? "border-rose-200 bg-rose-50 text-rose-600"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
                                    }`}
                                aria-label={
                                    isVideoOn
                                        ? "Turn video off"
                                        : "Turn video on"
                                }
                                title={
                                    isScreenSharing
                                        ? "Stop screen sharing before enabling camera"
                                        : "Camera"
                                }
                            >
                                <i
                                    className={`${isVideoOn
                                        ? "ri-video-line"
                                        : "ri-video-off-line"
                                        } text-xl`}
                                />
                                <span className="mt-1 text-[9px] font-bold">
                                    Video
                                </span>
                            </button>

                            {/* SCREEN SHARE */}
                            <button
                                type="button"
                                onClick={
                                    isScreenSharing
                                        ? stopScreenShare
                                        : handleScreenShare
                                }
                                disabled={callStatus !== "connected"}
                                className={`flex h-14 w-14 flex-col items-center justify-center rounded-2xl border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${isScreenSharing
                                    ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
                                    }`}
                                aria-label={
                                    isScreenSharing
                                        ? "Stop screen sharing"
                                        : "Start screen sharing"
                                }
                                title={
                                    isScreenSharing
                                        ? "Stop screen sharing"
                                        : "Share your screen"
                                }
                            >
                                <i
                                    className={`${isScreenSharing
                                        ? "ri-stop-circle-line"
                                        : "ri-computer-line"
                                        } text-xl`}
                                />
                                <span className="mt-1 text-[9px] font-bold">
                                    Share
                                </span>
                            </button>

                            {/* MICROPHONE */}
                            <button
                                type="button"
                                onClick={handleMute}
                                disabled={callStatus !== "connected"}
                                className={`flex h-14 w-14 flex-col items-center justify-center rounded-2xl border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${isMuted
                                    ? "border-rose-200 bg-rose-50 text-rose-600"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
                                    }`}
                                aria-label={
                                    isMuted
                                        ? "Unmute microphone"
                                        : "Mute microphone"
                                }
                            >
                                <i
                                    className={`${isMuted
                                        ? "ri-mic-off-line"
                                        : "ri-mic-line"
                                        } text-xl`}
                                />
                                <span className="mt-1 text-[9px] font-bold">
                                    Mic
                                </span>
                            </button>
                        </div>

                        {/* CALL ACTIONS */}
                        <div className="flex w-full flex-wrap items-center justify-center gap-3 sm:gap-5">

                            {(callStatus === "idle" ||
                                callStatus === "ended") && (
                                    <button
                                        type="button"
                                        onClick={handleStartCall}
                                        disabled={loading}
                                        className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        <i className="ri-vidicon-line text-lg" />
                                        <span>Call</span>
                                    </button>
                                )}

                            {callStatus === "incoming" && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleAcceptCall}
                                        disabled={loading}
                                        className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        <i className="ri-phone-fill text-lg" />
                                        <span>Accept</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleEndCall}
                                        className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 text-sm font-bold text-white transition hover:bg-rose-600"
                                    >
                                        <i className="ri-phone-off-line text-lg" />
                                        <span>Reject</span>
                                    </button>
                                </>
                            )}

                            {(callStatus === "calling" ||
                                callStatus === "connecting" ||
                                callStatus === "connected") && (
                                    <button
                                        type="button"
                                        onClick={handleEndCall}
                                        className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 text-sm font-bold text-white shadow-lg transition hover:bg-rose-600"
                                    >
                                        <i className="ri-phone-off-line text-lg" />
                                        <span>End Call</span>
                                    </button>
                                )}
                        </div>

                        <p className="mt-7 flex items-center gap-2 text-center text-xs text-slate-400">
                            <i className="ri-lock-line text-sm" />
                            Your video conversations are private and secure.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default VideoCall;
