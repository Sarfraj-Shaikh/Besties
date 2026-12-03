import { useNavigate } from "react-router-dom";
const siteName = import.meta.env.VITE_SITE_NAME;

const Home = () => {
    const navigate = useNavigate();

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            {/* HERO SECTION */}
            <section className="mx-auto flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 py-16 text-center shadow-xl shadow-indigo-200/50 sm:px-12 sm:py-20 lg:py-24">

                {/* HEADING */}
                <div className="max-w-3xl">
                    <h1 className="text-3xl font-extrabold capitalize tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                        Welcome to <span className="text-amber-300">{siteName}</span>
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-indigo-100 sm:text-lg sm:leading-8">
                        Connect, chat, and share moments with your best friends - wherever they are.
                    </p>
                </div>

                {/* ACTION */}
                <div className="mt-9 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">
                    <button
                        onClick={() => navigate("/login")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-indigo-700 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-indigo-50 hover:shadow-xl active:scale-95 cursor-pointer"
                    >
                        <i className="ri-login-box-line text-lg" />
                        <span>Login</span>
                    </button>

                    <button
                        onClick={() => navigate("/signup")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/20 active:scale-95 cursor-pointer"
                    >
                        <i className="ri-user-add-line text-lg" />
                        <span>Signup</span>
                    </button>
                </div>
            </section>

            {/* FEATURES SECTION */}
            <section className="mx-auto mt-20">
                {/* SECTION HEADING */}
                <div className="mb-10 text-center">
                    <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Features You'll Love
                    </p>
                    <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-indigo-600" />
                </div>

                {/* FEATURES LIST */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {/* FEATURE: REAL-TIME CHAT */}
                    <div className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50 sm:p-8">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white">
                            <i className="ri-message-3-line text-3xl" />
                        </div>

                        <div className="mt-6">
                            <p className="text-lg font-bold text-slate-900">
                                Real-time Chat
                            </p>
                            <p className="mt-3 text-sm leading-7 text-slate-500">
                                Stay connected with instant messaging and emoji support.
                            </p>
                        </div>
                    </div>

                    {/* FEATURE: VIDEO CALLS */}
                    <div className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50 sm:p-8">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white">
                            <i className="ri-video-chat-line text-3xl" />
                        </div>

                        <div className="mt-6">
                            <p className="text-lg font-bold text-slate-900">
                                Video Calls
                            </p>
                            <p className="mt-3 text-sm leading-7 text-slate-500">
                                Talk face-to-face with HD-quality video calls.
                            </p>
                        </div>
                    </div>

                    {/* FEATURE: AUDIO CALLS */}
                    <div className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50 sm:p-8">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white">
                            <i className="ri-phone-line text-3xl" />
                        </div>

                        <div className="mt-6">
                            <p className="text-lg font-bold text-slate-900">
                                Audio Calls
                            </p>
                            <p className="mt-3 text-sm leading-7 text-slate-500">
                                Enjoy crystal-clear voice chats anywhere, anytime.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* WHY SECTION */}
            <section className="mx-auto mt-20">
                {/* SECTION HEADING */}
                <div className="mb-8 text-center">
                    <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Why <span className="text-indigo-600">{siteName}</span>
                    </p>
                    <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-indigo-600" />
                </div>

                {/* BENEFITS LIST */}
                <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
                    <ul className="space-y-5">

                        {/* BENEFIT: STAY CONNECTED */}
                        <li className="flex items-start gap-4">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                <i className="ri-check-line text-lg" />
                            </span>
                            <p className="text-sm leading-7 text-slate-600 sm:text-base">
                                Stay connected with friends and family across the globe
                            </p>
                        </li>

                        {/* BENEFIT: BUILD COMMUNITIES */}
                        <li className="flex items-start gap-4">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                <i className="ri-check-line text-lg" />
                            </span>
                            <p className="text-sm leading-7 text-slate-600 sm:text-base">
                                Build communities around your interests
                            </p>
                        </li>

                        {/* BENEFIT: IMPROVE COMMUNICATION */}
                        <li className="flex items-start gap-4">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                <i className="ri-check-line text-lg" />
                            </span>
                            <p className="text-sm leading-7 text-slate-600 sm:text-base">
                                Improve communication skills and confidence
                            </p>
                        </li>

                        {/* BENEFIT: STAY UPDATED */}
                        <li className="flex items-start gap-4">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                <i className="ri-check-line text-lg" />
                            </span>
                            <p className="text-sm leading-7 text-slate-600 sm:text-base">
                                Stay updated with real-time events and news
                            </p>
                        </li>

                        {/* BENEFIT: COLLABORATE AND SHARE */}
                        <li className="flex items-start gap-4">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                <i className="ri-check-line text-lg" />
                            </span>
                            <p className="text-sm leading-7 text-slate-600 sm:text-base">
                                Collaborate and share memories seamlessly
                            </p>
                        </li>

                    </ul>
                </div>
            </section>
        </main>
    );
};

export default Home;
