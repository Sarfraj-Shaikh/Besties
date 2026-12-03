import { Outlet, useLocation } from "react-router-dom";
import Aside from "../Aside";
import AllPosts from "../AllPosts";
import FriendsAside from "../FriendAside";

const AppLayout = () => {
    const location = useLocation();
    const path = location.pathname;

    return (
        <div className="min-h-screen bg-slate-50">

            {/* DASHBOARD GRID LAYOUT */}
            <div className="mx-auto grid min-h-screen w-full max-w-[1800px] grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_300px]">

                {/* LEFT SIDEBAR */}
                <Aside />

                {/* MAIN CONTENT */}
                <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-7">
                    {path === "/app" ? <AllPosts /> : <Outlet />}
                </main>

                {/* RIGHT SIDEBAR */}
                <FriendsAside />

            </div>
        </div>
    );
};

export default AppLayout;
