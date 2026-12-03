import { useNavigate, useLocation } from "react-router-dom";
import { checkAxiosError, errToast, successToast } from "../../../utils/toast.util";
import api from "../../../utils/api-handler.util";
import { useState } from "react";

const userData = localStorage.getItem("user");
const data = userData ? JSON.parse(userData) : null;

// PROFILE DATA
const profileData = {
    _id: data?._id,
    fullname: data?.fullname,
    email: data?.email,
    profileImg: data?.profileImg,
};

const menuList = [
    { name: "Dashboard", path: "/app", icon: "ri-dashboard-line" },
    { name: "My Post", path: "/app/my-posts", icon: "ri-article-line" },
    { name: "Friends", path: "/app/friends", icon: "ri-group-line" },
];

const Aside = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        try {
            setLoading(true);

            const { data } = await api.get("/api/auth/logout");
            successToast(data.message);
            localStorage.setItem("user", JSON.stringify(null));
            navigate("/login", { replace: true });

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

    return (
        <aside className="z-20 flex flex-col border-b border-slate-200 bg-white px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 lg:px-5 lg:py-7">

            {/* PROFILE */}
            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-slate-50 p-3">
                <img
                    src={profileData.profileImg || "/assets/default-avatar.webp"}
                    alt={profileData.fullname || "Profile"}
                    loading="eager"
                    className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                />

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold capitalize text-slate-800">
                        {profileData.fullname}
                    </p>
                    <p className="truncate text-xs lowercase text-slate-500">
                        {profileData.email}
                    </p>
                </div>
            </div>

            {/* NAVIGATION HEADING */}
            <div className="mb-3 mt-7 hidden lg:block">
                <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Main Menu
                </p>
            </div>

            {/* MENUS */}
            <nav className="mt-4 flex gap-2 overflow-x-auto lg:mt-0 lg:flex-col lg:overflow-visible">
                {menuList.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <button key={item.path} type="button" onClick={() => navigate(item.path)} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-200 cursor-pointer ${isActive ? "bg-indigo-600 text-white shadow-indigo-200" : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"}`}>
                            <i className={`${item.icon} text-xl`} />
                            <span>{item.name}</span>
                            {isActive && <i className="ri-arrow-right-s-line ml-auto text-lg" />}
                        </button>
                    );
                })}

                {/* LOGOUT */}
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ${loading
                        ? "cursor-not-allowed bg-indigo-600 text-white opacity-80"
                        : "cursor-pointer text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                        }`}
                >
                    {loading ? (
                        <i className="ri-loader-4-line animate-spin text-xl" />
                    ) : (
                        <i className="ri-logout-box-r-line text-xl" />
                    )}

                    <span>{loading ? "Logging out..." : "Logout"}</span>
                </button>
            </nav>

            {/* SIDEBAR BOTTOM */}
            <div className="mt-auto hidden border-t border-slate-100 pt-5 lg:block">
                <p className="px-3 text-xs leading-6 text-slate-400">
                    Connect with your friends and share your moments.
                </p>
            </div>

        </aside>
    );
};

export default Aside;
