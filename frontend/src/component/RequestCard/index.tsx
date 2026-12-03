
import { useState } from "react";
import { checkAxiosError, errToast, successToast } from "../../utils/toast.util";
import type { RequestCardProps } from "../../interface/components/friends-aside-card.interface";
import api from "../../utils/api-handler.util";

const RequestCard = ({ id, user }: RequestCardProps) => {
    const [isAdding, setIsAdding] = useState(false);

    // ACCEPT FRIEND REQUEST
    const handleAcceptRequest = async (id: string) => {
        try {
            setIsAdding(true);

            const { data } = await api.put(`/api/friend/request/${id}`);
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
        <div key={id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all hover:border-indigo-100">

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

                {/* ACCEPT BUTTON */}
                <button
                    type="button"
                    disabled={isAdding}
                    onClick={() => handleAcceptRequest(id)}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                    {isAdding ? (
                        <i className="ri-loader-4-line animate-spin text-sm" />
                    ) : (
                        <i className="ri-check-line text-sm" />
                    )}
                    <span>{isAdding ? "Accepting..." : "Accept"}</span>
                </button>
            </div>

        </div>
    );
};

export default RequestCard;
