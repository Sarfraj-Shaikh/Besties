import { useEffect, useState } from "react";
import socket from "../../../../config/socket.config";
import { checkAxiosError, errToast } from "../../../../utils/toast.util";
import api from "../../../../utils/api-handler.util";
import { useLocation, useParams } from "react-router-dom";
import type { MessageInterface } from "../../../../interface/app/communication.interface";
import { nanoid } from "nanoid";

const userData = localStorage.getItem("user");
const sessionData = userData ? JSON.parse(userData) : null;

interface ChatInterface {
    _id: string;
    from: {
        _id: string;
        fullname: string;
        profileImg: string;
    };
    to: string;
    message: string;
    createdAt: string;
}

const currentUser = {
    _id: "user_001",
    fullname: "You",
    profileImg: "/assets/default-avatar.webp",
};

const Chats = () => {
    const location = useLocation();

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [chats, setChats] = useState<ChatInterface[]>([]);
    const { id } = useParams();
    const remoteUser = location.state?.user;

    // FORMAT MESSAGE TIME
    const formatTime = (date: string) => {
        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // HANDLE SEND MESSAGE
    const handleSendMessage = () => {
        const trimmedMessage = message.trim();

        if (!trimmedMessage || !id) return;

        const payload = {
            _id: nanoid(),
            from: sessionData,
            to: id,
            message: trimmedMessage,
            createdAt: new Date().toISOString(),
        };

        // OPTIMISTIC UPDATE
        setChats((prev) => [...prev, payload]);

        // SEND MESSAGE
        socket.emit("message", {
            to: id,
            message: trimmedMessage,
        });

        setMessage("");
    };

    // HANDLE ENTER KEY
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            handleSendMessage();
        }
    };

    // MESSAGE HANDLER
    const messageHandler = (messageRecieved: MessageInterface) => {
        setChats((prev: any) => [...prev, messageRecieved])
    };

    // FETCH ALL DATA
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const { data } = await api.get(`/api/chat/${id}`);
                setChats(data.chats);

            } catch (err: unknown) {
                // AXIOS ERRORS
                if (checkAxiosError(err)) return;

                // SYSTEM ERRORS
                if (err instanceof Error) {
                    return errToast(err.message);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        // SET OLD CHATS (FROM DB)
        socket.on("message", messageHandler)

        return () => {
            socket.off("message", messageHandler)
        };
    }, [id])

    return (
        <main className="min-h-screen bg-slate-50 p-1">
            <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">

                {/* HEADER */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="relative shrink-0">
                            <img
                                src={remoteUser?.profileImg || "/assets/default-avatar.webp"}
                                alt={remoteUser?.fullname || "User"}
                                className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                            />
                            <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500"></span>
                        </div>

                        <div className="min-w-0">
                            <h2 className="truncate text-base font-bold text-slate-800 sm:text-lg capitalize">
                                {remoteUser?.fullname || "Chat"}
                            </h2>
                            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                Online
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                        <i className="ri-message-3-line text-base"></i>
                        <span className="hidden sm:inline">Personal Chat</span>
                    </div>
                </div>

                {/* CHAT CONTENT */}
                <div className="flex flex-1 flex-col overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
                    {loading ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-slate-400">
                            <i className="ri-loader-4-line animate-spin text-3xl text-indigo-600"></i>
                            <p className="text-sm font-medium">Loading messages...</p>
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                <i className="ri-chat-3-line text-3xl"></i>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">No Messages Yet</h3>
                            <p className="mt-1 max-w-xs text-sm text-slate-500">Start a conversation with {remoteUser?.fullname} by sending your first message.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-5">
                            {chats.map((item) => {

                                // CHECK WHETHER THE MESSAGE WAS SENT BY CURRENT USER
                                const isSender = item.from?._id === sessionData._id;

                                return (
                                    <div
                                        key={item._id}
                                        className={`flex w-full items-end gap-2 ${isSender ? "justify-end" : "justify-start"}`}
                                    >
                                        {!isSender && (
                                            <img
                                                src={item?.from?.profileImg || "/assets/default-avatar.webp"}
                                                alt={item?.from?.fullname || "Profile"}
                                                className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover"
                                            />
                                        )}

                                        <div className={`flex max-w-[85%] flex-col sm:max-w-[70%] ${isSender ? "items-end" : "items-start"}`}>
                                            <div className={`mb-1 flex items-center gap-2 px-1 text-xs font-semibold ${isSender ? "flex-row-reverse text-indigo-600" : "text-slate-600"}`}>
                                                <span className="capitalize">
                                                    {isSender ? item.from.fullname : "You"}
                                                </span>
                                            </div>

                                            <div className={`rounded-2xl px-4 py-3 shadow-sm ${isSender ? "rounded-br-sm bg-indigo-600 text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-700"}`}>
                                                <p className="break-words text-sm leading-relaxed capitalize">{item.message}</p>
                                            </div>

                                            <span className="mt-1.5 px-1 text-[11px] font-medium text-slate-400">
                                                {formatTime(item.createdAt)}
                                            </span>
                                        </div>

                                        {isSender && (
                                            <img src={currentUser.profileImg} alt={currentUser.fullname} className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* MESSAGE INPUT */}
                <div className="border-t border-slate-200 bg-white p-3 sm:p-5">
                    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                        <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
                            <i className="ri-edit-2-line shrink-0 text-lg text-slate-400"></i>
                            <input
                                type="text"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter Your Message Here..."
                                className="w-full min-w-0 bg-transparent py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleSendMessage}
                            disabled={!message.trim()}
                            className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="hidden sm:inline">Send</span>
                            <i className="ri-send-plane-fill text-base"></i>
                        </button>
                    </div>

                    <p className="mt-2 hidden text-center text-xs text-slate-400 sm:block">
                        Press Enter to send your message
                    </p>
                </div>
            </div>
        </main>
    );
};

export default Chats;