
import { useNavigate } from "react-router-dom";
import type { OnlinePeoplesCardProps } from "../../interface/components/friends-aside-card.interface";

const OnlinePeoplesCard = ({ id, user }: OnlinePeoplesCardProps) => {
    const navigate = useNavigate();

    return (
        <div key={id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all hover:border-indigo-100 hover:bg-indigo-50/40">

            {/* USER PROFILE */}
            <div className="relative shrink-0">
                <img src={user.profileImg || "/assets/default-avatar.webp"} alt={user.fullname || "Profile"} loading="lazy" className="h-10 w-10 rounded-full border border-slate-200 object-cover" />
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
            </div>

            {/* USER DETAILS */}
            <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-800">
                    {user.fullname}
                </p>
                <p className="mt-1 text-[10px] font-medium text-green-600">
                    Online
                </p>
            </div>

            {/* ACTIONS */}
            <div className="flex shrink-0 items-center gap-1">

                {/* AUDIO CALL */}
                <button type="button" title="Audio Call" aria-label="Audio Call" onClick={() => navigate("/app/call/voice")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer">
                    <i className="ri-phone-line text-base" />
                </button>

                {/* VIDEO CALL */}
                <button type="button" title="Video Call" aria-label="Video Call" onClick={() => navigate("/app/call/video")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer">
                    <i className="ri-video-line text-base" />
                </button>

                {/* CHAT MESSAGE */}
                <button type="button" title="Chat" aria-label="Chat" onClick={() => navigate("/app/chat")} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 transition-all hover:bg-indigo-600 hover:text-white cursor-pointer">
                    <i className="ri-chat-3-line text-base" />
                </button>

            </div>
        </div>
    );
};

export default OnlinePeoplesCard;
