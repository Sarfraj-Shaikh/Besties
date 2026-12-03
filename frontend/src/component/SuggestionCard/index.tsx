import { useState } from "react";
import { checkAxiosError, errToast, successToast } from "../../utils/toast.util";
import type { SuggestionCardProps } from "../../interface/components/friends-aside-card.interface";
import api from "../../utils/api-handler.util";

const SuggestionCard = (user: SuggestionCardProps) => {
    const [isAdding, setIsAdding] = useState(false);

    // SEND FRIEND REQUEST
    const handleAddFriend = async (id: string) => {
        try {
            setIsAdding(true);

            const { data } = await api.post("/api/friend/add", { friendId: id });
            successToast(data.message);
            window.location.reload();
            
        } catch (err: unknown) {
            // AXIOS ERRORS
            if (checkAxiosError(err)) return;

            // SYSTEM ERRORS
            if (err instanceof Error) {
                return errToast(err.message);
            }
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <div
            key={user?._id}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all hover:border-indigo-100"
        >

            {/* USER PROFILE */}
            <img
                src={user.profileImg || "/assets/default-avatar.webp"}
                alt={user.fullname || "Profile"}
                loading="lazy"
                className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
            />

            {/* USER DETAILS */}
            <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-800 capitalize">
                    {user.fullname}
                </p>

                {/* ADD FRIEND BUTTON */}
                <button
                    type="button"
                    disabled={isAdding}
                    onClick={() => handleAddFriend(user._id)}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-600 transition-all hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                    {isAdding ? (
                        <i className="ri-loader-4-line animate-spin text-sm" />
                    ) : (
                        <i className="ri-add-line text-sm" />
                    )}
                    <span>{isAdding ? "Adding..." : "Add Friend"}</span>
                </button>
            </div>

        </div>
    );
};

export default SuggestionCard;
