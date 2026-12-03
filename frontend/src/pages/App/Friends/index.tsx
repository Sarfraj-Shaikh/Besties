import { useEffect, useState } from "react";
import { checkAxiosError, errToast, successToast } from "../../../utils/toast.util";
import moment from "moment";
import type { FriendInterface } from "../../../interface/app/friend.interface";
import api from "../../../utils/api-handler.util";

const Friends = () => {
    const [loading, setLoading] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [friends, setFriends] = useState<FriendInterface[]>([]);

    // FETCH ALL FRIENDS
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const { data } = await api.get("/api/friend");
                console.log(data.friends);

                setFriends(data.friends);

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
    }, []);

    // HANDLE REMOVE FRIEND
    const handleUnfriend = async (id: string) => {
        try {
            setIsRemoving(true);

            const { data } = await api.delete(`/api/friend/${id}`);
            successToast(data.message);
            window.location.reload();

        } catch (err: unknown) {
            // AXIOS ERRORS
            if (checkAxiosError(err)) return;

            // SYSTEM ERRORS
            if (err instanceof Error) {
                return errToast(err.message);
            };
        } finally {
            setIsRemoving(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
            {/* FRIENDS CONTAINER */}
            <div className="mx-auto w-full">

                {/* PAGE HEADER */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                            <i className="ri-user-heart-line text-2xl" />
                        </div>

                        <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            My Friends
                        </p>

                        <p className="mt-2 text-sm text-slate-500 sm:text-base">
                            Stay connected with the people who matter to you.
                        </p>
                    </div>

                    {/* FRIEND COUNT */}
                    <div className="flex w-fit items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                        <i className="ri-group-line text-2xl text-indigo-600" />
                        <div>
                            <p className="text-lg font-extrabold leading-none text-slate-900">
                                {friends.length}
                            </p>
                            <p className="mt-1 text-xs font-medium text-slate-500">
                                Total Friends
                            </p>
                        </div>
                    </div>
                </div>

                {/* FRIENDS CONTENT */}
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">

                    {/* SECTION HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-8">
                        <div>
                            <p className="text-lg font-bold text-slate-900">
                                Friends List
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Manage your connections.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                            <i className="ri-shield-check-line text-base" />
                            <span>Your Connections</span>
                        </div>
                    </div>

                    {/* LOADING STATE */}
                    {loading && (
                        <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12">
                            <i className="ri-loader-4-line animate-spin text-4xl text-indigo-600" />
                            <p className="mt-4 text-sm font-semibold text-slate-700">
                                Loading Friends...
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                                Please wait while we fetch your connections.
                            </p>
                        </div>
                    )}

                    {/* EMPTY STATE */}
                    {!loading && friends.length === 0 && (
                        <div className="flex min-h-80 flex-col items-center justify-center px-5 py-12 text-center sm:min-h-96">
                            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-500">
                                <i className="ri-user-add-line text-4xl" />
                            </div>

                            <p className="text-xl font-extrabold text-slate-900">
                                No Friends Yet!
                            </p>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                Your friends list is currently empty. Start connecting with people and build your community.
                            </p>

                            <div className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-600">
                                <i className="ri-user-search-line text-lg" />
                                <span>Discover New People</span>
                            </div>
                        </div>
                    )}

                    {/* FRIENDS LIST */}
                    {!loading && friends.length !== 0 && (
                        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
                            {friends.map((item) => (
                                <div key={item?._id} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50">

                                    {/* FRIEND PROFILE */}
                                    <div className="flex items-center gap-3">
                                        <div className="relative shrink-0">
                                            <img
                                                src={item?.friend?.profileImg || "/assets/default-avatar.webp"}
                                                alt={item?.friend?.fullname || "Profile"}
                                                loading="lazy"
                                                className="h-14 w-14 rounded-2xl border border-slate-100 bg-slate-50 object-cover"
                                            />

                                            <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500">
                                                <i className="ri-check-line text-xs text-white" />
                                            </span>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-bold text-slate-900 capitalize">
                                                {item?.friend?.fullname}
                                            </p>

                                            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                                <i className="ri-time-line text-sm" />
                                                <span className="capitalize">
                                                    Added: {moment(item?.createdAt).fromNow()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* FRIEND ACTIONS */}
                                    <div className="mt-5 border-t border-slate-100 pt-4">
                                        <button
                                            type="button"
                                            disabled={isRemoving}
                                            onClick={() => handleUnfriend(item?._id)}
                                            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 text-xs font-bold text-rose-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                        >
                                            {isRemoving ? (
                                                <>
                                                    <i className="ri-loader-4-line animate-spin text-base" />
                                                    <span>Removing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <i className="ri-user-unfollow-line text-base" />
                                                    <span>Unfriend</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </main>
    );
};

export default Friends;