
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { checkAxiosError, errToast } from "../../../../utils/toast.util";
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
    profileImg: string;
}

interface IncomingOffer {
    offer: RTCSessionDescriptionInit;
    from: User & { socketId?: string };
    type: string;
}

const getSessionUser = (): User | null => {
    try {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
};

const waitForSocketConnection = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (socket.connected) {
            resolve();
            return;
        }

        const cleanup = () => {
            clearTimeout(timeout);
            socket.off("connect", onConnect);
            socket.off("connect_error", onError);
        };

        const onConnect = () => {
            cleanup();
            resolve();
        };

        const onError = (error: Error) => {
            cleanup();
            reject(error);
        };

        const timeout = window.setTimeout(() => {
            cleanup();
            reject(new Error("Socket connection timeout"));
        }, 10000);

        socket.on("connect", onConnect);
        socket.on("connect_error", onError);

        socket.connect();
    });
};

const AudioCall = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();

    const currentUser = getSessionUser();

    // GET REMOTE USER FROM NAVIGATION STATE
    const navigatedUser = location.state?.user as User | undefined;

    // STATES
    const [callStatus, setCallStatus] = useState<CallStatus>("idle");
    const [isMuted, setIsMuted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [remoteUser, setRemoteUser] = useState<User>(() => ({
        _id: navigatedUser?._id || id || "",
        fullname: navigatedUser?.fullname || "Remote User",
        profileImg: navigatedUser?.profileImg || "",
    }));

    const [duration, setDuration] = useState(0);

    // REFS
    const rtc = useRef<RTCPeerConnection | null>(null);
    const localStream = useRef<MediaStream | null>(null);
    const remoteAudio = useRef<HTMLAudioElement | null>(null);

    const incomingOffer = useRef<IncomingOffer | null>(null);
    const remoteUserId = useRef<string>(id || "");
    const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

    const callActive = useRef(false);
    const callStatusRef = useRef<CallStatus>("idle");

    // KEEP STATUS REF UPDATED
    const updateStatus = (status: CallStatus) => {
        callStatusRef.current = status;
        setCallStatus(status);
    };

    // GET TWILIO ICE SERVERS
    const getIceServers = async (): Promise<RTCIceServer[]> => {
        const response = await api.get("/api/twilio/turn-server");

        const iceServers =
            response.data?.iceServers ??
            response.data?.data?.iceServers;

        if (!Array.isArray(iceServers) || !iceServers.length) {
            throw new Error("TURN servers not found in API response");
        }

        return iceServers;
    };

    // GET MICROPHONE
    const getMicrophone = async () => {
        if (localStream.current?.active) {
            return localStream.current;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error(
                "Microphone access requires HTTPS or localhost."
            );
        }

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
            },
            video: false,
        });

        localStream.current = stream;

        return stream;
    };

    // CREATE WEBRTC CONNECTION
    const createPeerConnection = async () => {
        if (rtc.current) {
            rtc.current.close();
            rtc.current = null;
        }

        const iceServers = await getIceServers();

        const peer = new RTCPeerConnection({
            iceServers,
            iceCandidatePoolSize: 10,
        });

        rtc.current = peer;

        // ADD LOCAL AUDIO TRACKS
        const stream = await getMicrophone();

        stream.getAudioTracks().forEach(track => {
            peer.addTrack(track, stream);
        });

        // SEND ICE CANDIDATES
        peer.onicecandidate = (event) => {
            if (event.candidate && remoteUserId.current) {
                socket.emit("candidate", {
                    candidate: event.candidate.toJSON(),
                    to: remoteUserId.current,
                });
            }
        };

        // RECEIVE REMOTE AUDIO
        peer.ontrack = async (event) => {
            if (remoteAudio.current) {
                remoteAudio.current.srcObject = event.streams[0];

                try {
                    await remoteAudio.current.play();
                } catch {
                    console.warn("Remote audio playback requires user interaction.");
                }
            }
        };

        // CONNECTION STATE
        peer.onconnectionstatechange = () => {
            const state = peer.connectionState;

            console.log("WebRTC Connection:", state);

            if (state === "connected") {
                callActive.current = true;
                updateStatus("connected");
            }

            if (state === "failed" || state === "closed") {
                if (callStatusRef.current !== "ended") {
                    cleanupCall();
                    updateStatus("ended");
                }
            }

            if (state === "disconnected") {
                console.warn("WebRTC temporarily disconnected");
            }
        };

        return peer;
    };

    // ADD QUEUED ICE CANDIDATES
    const flushCandidates = async () => {
        const peer = rtc.current;

        if (!peer?.remoteDescription) return;

        const candidates = [...pendingCandidates.current];

        pendingCandidates.current = [];

        for (const candidate of candidates) {
            try {
                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );
            } catch (error) {
                console.error("ICE Candidate Error:", error);
            }
        }
    };

    // RECEIVE ICE CANDIDATE
    const onCandidate = async (payload: {
        candidate: RTCIceCandidateInit;
    }) => {
        try {
            const peer = rtc.current;

            if (!peer || !peer.remoteDescription) {
                pendingCandidates.current.push(payload.candidate);
                return;
            }

            await peer.addIceCandidate(
                new RTCIceCandidate(payload.candidate)
            );
        } catch (error) {
            console.error("Add ICE Candidate Failed:", error);
        }
    };

    // START OUTGOING CALL
    const handleStartCall = async () => {
        if (!id || !currentUser?._id || loading) return;

        try {
            setLoading(true);

            await waitForSocketConnection();

            remoteUserId.current = id;

            // MICROPHONE + PEER CONNECTION
            const peer = await createPeerConnection();

            // CREATE OFFER
            const offer = await peer.createOffer();

            await peer.setLocalDescription(offer);

            // SEND OFFER TO RECEIVER
            socket.emit("offer", {
                offer,
                to: id,
                from: currentUser,
                type: "audio",
            });

            callActive.current = true;
            updateStatus("calling");

        } catch (error: unknown) {
            if (checkAxiosError(error)) return;

            if (error instanceof Error) {
                errToast(error.message);
            }

            cleanupCall();
            updateStatus("idle");
        } finally {
            setLoading(false);
        }
    };

    // RECEIVE INCOMING CALL
    const onOffer = (payload: IncomingOffer) => {
        try {
            if (payload.type !== "audio") return;

            // PREVENT ANOTHER CALL WHILE BUSY
            if (
                callStatusRef.current !== "idle" &&
                callStatusRef.current !== "ended"
            ) {
                socket.emit("end", {
                    to: payload.from._id,
                });
                return;
            }

            incomingOffer.current = payload;
            remoteUserId.current = payload.from._id;

            setRemoteUser({
                _id: payload.from._id,
                fullname: payload.from.fullname,
                profileImg: payload.from.profileImg,
            });

            updateStatus("incoming");

        } catch (error) {
            console.error("Incoming Offer Error:", error);
        }
    };

    // ACCEPT INCOMING CALL
    const handleAcceptCall = async () => {
        const payload = incomingOffer.current;

        if (!payload || loading) return;

        try {
            setLoading(true);

            await waitForSocketConnection();

            remoteUserId.current = payload.from._id;

            // CREATE PEER CONNECTION
            const peer = await createPeerConnection();

            // SET CALLER OFFER
            await peer.setRemoteDescription(
                new RTCSessionDescription(payload.offer)
            );

            // ADD BUFFERED ICE CANDIDATES
            await flushCandidates();

            // CREATE ANSWER
            const answer = await peer.createAnswer();

            await peer.setLocalDescription(answer);

            // SEND ANSWER TO CALLER
            socket.emit("answer", {
                answer,
                to: payload.from._id,
            });

            incomingOffer.current = null;

            updateStatus("connecting");

        } catch (error: unknown) {
            if (checkAxiosError(error)) return;

            if (error instanceof Error) {
                errToast(error.message);
            }

            socket.emit("end", {
                to: remoteUserId.current,
            });

            cleanupCall();
            updateStatus("ended");

        } finally {
            setLoading(false);
        }
    };

    // RECEIVE ANSWER
    const onAnswer = async (payload: {
        answer: RTCSessionDescriptionInit;
    }) => {
        try {
            const peer = rtc.current;

            if (!peer || peer.signalingState !== "have-local-offer") {
                return;
            }

            await peer.setRemoteDescription(
                new RTCSessionDescription(payload.answer)
            );

            await flushCandidates();

        } catch (error) {
            console.error("Set Remote Answer Failed:", error);
        }
    };

    // CLEANUP ALL CALL RESOURCES
    const cleanupCall = useCallback(() => {
        // STOP LOCAL AUDIO TRACKS
        localStream.current?.getTracks().forEach(track => {
            track.stop();
        });

        localStream.current = null;

        // CLOSE PEER CONNECTION
        if (rtc.current) {
            rtc.current.onicecandidate = null;
            rtc.current.ontrack = null;
            rtc.current.onconnectionstatechange = null;

            rtc.current.close();
            rtc.current = null;
        }

        // CLEAR REMOTE AUDIO
        if (remoteAudio.current) {
            remoteAudio.current.pause();
            remoteAudio.current.srcObject = null;
        }

        // RESET REFS
        pendingCandidates.current = [];
        incomingOffer.current = null;
        callActive.current = false;

        setIsMuted(false);
        setDuration(0);

    }, []);

    // LOCAL END / REJECT CALL
    const handleEndCall = () => {
        const peerId = remoteUserId.current;

        if (peerId && socket.connected) {
            socket.emit("end", {
                to: peerId,
            });
        }

        cleanupCall();
        updateStatus("ended");
    };

    // REMOTE END / REJECT CALL
    const onEndCallRemote = () => {
        cleanupCall();
        updateStatus("ended");
    };

    // MUTE / UNMUTE MICROPHONE
    const toggleMic = () => {
        const audioTracks = localStream.current?.getAudioTracks();

        if (!audioTracks?.length) return;

        const nextMuted = !isMuted;

        audioTracks.forEach(track => {
            track.enabled = !nextMuted;
        });

        setIsMuted(nextMuted);
    };

    // SOCKET EVENT LISTENERS
    useEffect(() => {
        socket.on("offer", onOffer);
        socket.on("answer", onAnswer);
        socket.on("candidate", onCandidate);
        socket.on("end", onEndCallRemote);

        socket.emit("get-online");

        return () => {
            socket.off("offer", onOffer);
            socket.off("answer", onAnswer);
            socket.off("candidate", onCandidate);
            socket.off("end", onEndCallRemote);

            cleanupCall();
        };
    }, [cleanupCall]);

    // CALL DURATION
    useEffect(() => {
        if (callStatus !== "connected") return;

        const interval = window.setInterval(() => {
            setDuration(previous => previous + 1);
        }, 1000);

        return () => window.clearInterval(interval);
    }, [callStatus]);

    // FORMAT DURATION
    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    const isActive = [
        "calling",
        "connecting",
        "connected",
    ].includes(callStatus);

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">

            <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">

                {/* HEADER */}
                <header className="flex items-center justify-between border-b border-slate-100 p-5">

                    <div className="flex items-center gap-3">

                        <img
                            src={
                                remoteUser.profileImg ||
                                "/assets/default-avatar.webp"
                            }
                            alt={remoteUser.fullname}
                            className="h-12 w-12 rounded-xl object-cover"
                        />

                        <div>
                            <h2 className="font-bold capitalize text-slate-900">
                                {remoteUser.fullname}
                            </h2>

                            <p className="text-xs text-slate-500">
                                Audio Calling
                            </p>
                        </div>

                    </div>

                    <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                        <i className="ri-phone-line mr-1" />
                        Voice Call
                    </span>

                </header>

                {/* CALL BODY */}
                <section className="flex min-h-[430px] flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-white p-8">

                    <div className="relative mb-6">

                        {callStatus === "connected" && (
                            <div className="absolute -inset-3 animate-pulse rounded-full bg-emerald-100" />
                        )}

                        <img
                            src={
                                remoteUser.profileImg ||
                                "/assets/default-avatar.webp"
                            }
                            alt={remoteUser.fullname}
                            className="relative h-36 w-36 rounded-full border-4 border-white object-cover shadow-lg"
                        />

                    </div>

                    <h1 className="text-2xl font-extrabold capitalize text-slate-900">
                        {remoteUser.fullname}
                    </h1>

                    <p className="mt-3 text-sm font-medium text-slate-500">
                        {callStatus === "idle" && "Ready to connect"}
                        {callStatus === "calling" && "Calling..."}
                        {callStatus === "incoming" && "Incoming audio call..."}
                        {callStatus === "connecting" && "Connecting..."}
                        {callStatus === "connected" && formatDuration(duration)}
                        {callStatus === "ended" && "Call ended"}
                    </p>

                    {callStatus === "connected" && (
                        <span className="mt-4 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-600">
                            <i className="ri-checkbox-circle-line mr-1" />
                            Connected
                        </span>
                    )}

                    {isMuted && (
                        <span className="mt-3 text-xs font-semibold text-rose-500">
                            <i className="ri-mic-off-line mr-1" />
                            Microphone muted
                        </span>
                    )}

                </section>

                {/* HIDDEN REMOTE AUDIO PLAYER */}
                <audio
                    ref={remoteAudio}
                    autoPlay
                    playsInline
                />

                {/* CALL CONTROLS */}
                <footer className="flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 p-6">

                    {/* START CALL */}
                    {(callStatus === "idle" || callStatus === "ended") && (
                        <button
                            type="button"
                            onClick={handleStartCall}
                            disabled={loading || !id}
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                        >
                            <i className="ri-phone-line text-lg" />
                            {loading ? "Please wait..." : "Start Call"}
                        </button>
                    )}

                    {/* ACCEPT CALL */}
                    {callStatus === "incoming" && (
                        <button
                            type="button"
                            onClick={handleAcceptCall}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                        >
                            <i className="ri-phone-fill text-lg" />
                            {loading ? "Connecting..." : "Accept"}
                        </button>
                    )}

                    {/* MUTE */}
                    {isActive && (
                        <button
                            type="button"
                            onClick={toggleMic}
                            className={`flex h-12 w-12 items-center justify-center rounded-xl ${isMuted
                                ? "bg-rose-100 text-rose-600"
                                : "bg-slate-100 text-slate-700"
                                }`}
                            title={isMuted ? "Unmute" : "Mute"}
                        >
                            <i className={
                                isMuted
                                    ? "ri-mic-off-line text-xl"
                                    : "ri-mic-line text-xl"
                            } />
                        </button>
                    )}

                    {/* END / REJECT */}
                    {(isActive || callStatus === "incoming") && (
                        <button
                            type="button"
                            onClick={handleEndCall}
                            className="flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 font-bold text-white transition hover:bg-rose-600"
                        >
                            <i className="ri-phone-off-line text-lg" />
                            {callStatus === "incoming" ? "Reject" : "End Call"}
                        </button>
                    )}

                </footer>

                <div className="pb-5 text-center text-xs text-slate-400">
                    <i className="ri-shield-check-line mr-1" />
                    Peer-to-peer encrypted audio connection
                </div>

            </div>

        </main>
    );
};

export default AudioCall;
