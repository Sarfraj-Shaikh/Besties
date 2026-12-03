import { useState, useEffect } from "react";
import type { OnlinePeopleInterface, RequestInterface, SuggestionInterface } from "../../../interface/app/friends-aside.interface";
import SuggestionCard from "../../../component/SuggestionCard";
import RequestCard from "../../../component/RequestCard";
import Empty from "../../../component/Empty";
import { checkAxiosError, errToast } from "../../../utils/toast.util";
import api from "../../../utils/api-handler.util";
import Loading from "../../../shared/LazyLoading";
import socket from "../../../config/socket.config";
import { useNavigate } from "react-router-dom";

const userData = localStorage.getItem("user");
const sessionData = userData ? JSON.parse(userData) : null;

const FriendsAside = () => {
    const navigate = useNavigate();

    // ALL STATES
    const [requests, setRequests] = useState<RequestInterface[]>([]);
    const [suggestions, setSuggestions] = useState<SuggestionInterface[]>([]);

    // ONLINE PEOPLES (ACTIVE USERS)
    const [onlinePeoples, setOnlinePeoples] = useState<OnlinePeopleInterface[]>([]);
    const [session, setLiveActiveSession] = useState(sessionData)
    const filteredOnlinePeople = onlinePeoples.filter(
        (item) => item._id !== sessionData?._id
    );

    const [loading, setLoading] = useState(false);

    // ONLINE PEOPLES HANDLER
    const onlineHandler = (users: any) => {
        setOnlinePeoples(users);
    };

    // GENERATE ACTIVE SESSION + NAVIGATE
    const generateActiveSession = (url: string, user: OnlinePeopleInterface) => {
        setLiveActiveSession(user)
        navigate(url, {
            state: { user }
        })
    };

    // FETCH ALL DATA
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { data: suggestionData } = await api.get("/api/friend/suggestion");
                const { data: requestData } = await api.get("/api/friend/requests");
                setSuggestions(suggestionData?.suggestedFriends);
                setRequests(requestData?.requests);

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

        // SOCKET.IO CONNECTION FOR ONLINE PEOPLES
        socket.on("online", onlineHandler)
        socket.emit("get-online")
        return () => {
            socket.off("online", onlineHandler)
        };
    }, []);

    if (loading) {
        return (<Loading fullScreen />)
    }

    return (
        <aside className="flex min-w-0 flex-col gap-6 border-t border-slate-200 bg-white px-4 py-6 sm:px-6 lg:col-span-2 xl:col-span-1 xl:sticky xl:top-0 xl:h-screen xl:overflow-y-auto xl:border-t-0 xl:border-l xl:px-4">

            {/* FRIEND REQUESTS */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-extrabold text-slate-800">
                        Requests
                    </p>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                        {requests.length}
                    </span>
                </div>

                {requests.length === 0 ? (
                    <Empty />
                ) : (
                    <div className="space-y-3">
                        {requests.map((item) => (
                            <RequestCard key={item._id} id={item._id} user={item.user} />
                        ))}
                    </div>
                )}
            </section>

            {/* SUGGESTIONS */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-extrabold text-slate-800">
                        Suggestions
                    </p>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                        {suggestions.length}
                    </span>
                </div>

                {suggestions.length === 0 ? (
                    <Empty />
                ) : (
                    <div className="space-y-3">
                        {suggestions.map((item) => (
                            <SuggestionCard
                                _id={item?._id}
                                fullname={item.fullname}
                                email={item.email}
                                createdAt={item.createdAt}
                                mobile={item.mobile}
                                profileImg={item.profileImg}
                                updatedAt={item.updatedAt}
                                key={item._id}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* ONLINE PEOPLE */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-extrabold text-slate-800">
                        Online People
                    </p>
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-600">
                        {filteredOnlinePeople.length}
                    </span>
                </div>

                {filteredOnlinePeople.length === 0 ? (<Empty />) : (
                    <div className="space-y-3">
                        {filteredOnlinePeople.map((item: any, idx: number) => (
                            <div
                                key={idx}
                                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all hover:border-indigo-100 hover:bg-indigo-50/40"
                            >

                                {/* USER PROFILE */}
                                <div className="relative shrink-0">
                                    <img
                                        src={item.profileImg || "/assets/default-avatar.webp"}
                                        alt={item.fullname || "Profile"}
                                        loading="lazy"
                                        className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                                    />
                                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                                </div>

                                {/* USER DETAILS */}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-slate-800 capitalize">
                                        {item.fullname}
                                    </p>
                                    <p className="mt-1 text-[10px] font-medium text-green-600">
                                        Online
                                    </p>
                                </div>

                                {/* ACTIONS */}
                                <div className="flex shrink-0 items-center gap-1">

                                    {/* AUDIO CALL */}
                                    <button
                                        type="button"
                                        title="Audio Call"
                                        aria-label="Audio Call"
                                        onClick={() => generateActiveSession(`/app/call/voice/${item._id}`, item)}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer"
                                    >
                                        <i className="ri-phone-line text-base" />
                                    </button>

                                    {/* VIDEO CALL */}
                                    <button
                                        type="button"
                                        title="Video Call"
                                        aria-label="Video Call"
                                        onClick={() => generateActiveSession(`/app/call/video/${item._id}`, item)}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer"
                                    >
                                        <i className="ri-video-line text-base" />
                                    </button>

                                    {/* CHAT MESSAGE */}
                                    <button
                                        type="button"
                                        title="Chat"
                                        aria-label="Chat"
                                        onClick={() => generateActiveSession(`/app/chat/${item._id}`, item)}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer"
                                    >
                                        <i className="ri-chat-3-line text-base" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </aside>
    );
};

export default FriendsAside;
