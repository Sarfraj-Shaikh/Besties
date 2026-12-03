import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { checkAxiosError, errToast, successToast } from "../../../utils/toast.util";
import api from "../../../utils/api-handler.util";

const Signup = () => {
    const navigate = useNavigate();

    // ALL STATES
    const [formData, setFormData] = useState({
        fullname: "",
        email: "",
        mobile: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // HANDLE INPUTS
    const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // FORM VALIDATION
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            // FORM DATA MISSING VALIDATION
            if (!formData) {
                errToast("Invalid Request");
                return;
            }

            // VALIDATION
            const { fullname, email, mobile, password } = formData;

            // FULL NAME VALIDATION
            if (!fullname || fullname.trim() === "") {
                errToast("Full Name Is Required");
                return;
            }

            // EMAIL VALIDATION
            if (!email || email.trim() === "") {
                errToast("Email ID Is Required");
                return;
            }

            // MOBILE VALIDATION
            if (!mobile || mobile.trim() === "") {
                errToast("Mobile No. Is Required");
                return;
            }

            // PASSWORD VALIDATION
            if (!password || password.trim() === "") {
                errToast("Password Is Required");
                return;
            }

            createAccount();

        } catch (err: unknown) {
            if (err instanceof Error) {
                return errToast(err.message);
            }
        }
    };

    // CREATE USER ACCOUNT
    const createAccount = async () => {
        try {
            setLoading(true);

            const payload = {
                fullname: formData.fullname.trim().toLowerCase(),
                email: formData.email.trim().toLowerCase(),
                mobile: formData.mobile.trim(),
                password: formData.password.trim().toLowerCase(),
            };

            const { data } = await api.post("/api/auth/signup", payload);
            successToast(data.message);

            // REDIRECT AFTER SUCCESSFUL SIGNUP
            navigate("/login");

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
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

            {/* SIGNUP CONTAINER */}
            <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">

                {/* LEFT SIDE */}
                <div className="flex items-center justify-center px-5 py-10 sm:px-10 sm:py-14 lg:px-14">

                    <div className="w-full max-w-md">

                        {/* HEADER */}
                        <div className="mb-9">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                <i className="ri-user-add-line text-3xl" />
                            </div>

                            <p className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                SIGN UP
                            </p>

                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Start your first chat now !
                            </p>
                        </div>

                        {/* FORM */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* FULL NAME */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Full Name
                                </label>

                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
                                    <i className="ri-user-3-line text-lg text-slate-400" />
                                    <input type="text" name="fullname" value={formData.fullname} onChange={handleInput} placeholder="Enter Your Full Name" autoComplete="name" className="h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 cursor-text" />
                                </div>
                            </div>

                            {/* EMAIL */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Email Address
                                </label>

                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
                                    <i className="ri-mail-line text-lg text-slate-400" />
                                    <input type="email" name="email" value={formData.email} onChange={handleInput} placeholder="Enter Your Email ID" autoComplete="email" className="h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 cursor-text" />
                                </div>
                            </div>

                            {/* MOBILE */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Mobile Number
                                </label>

                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
                                    <i className="ri-smartphone-line text-lg text-slate-400" />
                                    <input type="tel" name="mobile" value={formData.mobile} onChange={handleInput} placeholder="Enter Your Mobile" autoComplete="tel" className="h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 cursor-text" />
                                </div>
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Password
                                </label>

                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
                                    <i className="ri-lock-password-line text-lg text-slate-400" />
                                    <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInput} placeholder="Enter Your Password" autoComplete="new-password" className="h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 cursor-text" />

                                    {/* PASSWORD VISIBILITY */}
                                    <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="flex h-10 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-indigo-600 cursor-pointer" aria-label={showPassword ? "Hide password" : "Show password"}>
                                        <i className={`${showPassword ? "ri-eye-off-line" : "ri-eye-line"} text-lg`} />
                                    </button>
                                </div>
                            </div>

                            {/* REGISTER BUTTON */}
                            <button disabled={loading} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all duration-300 hover:bg-indigo-700 hover:shadow-indigo-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none cursor-pointer">
                                {loading ? (
                                    <>
                                        <i className="ri-loader-4-line animate-spin text-lg" />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <i className="ri-user-add-line text-lg" />
                                        <span>Register</span>
                                    </>
                                )}
                            </button>

                            {/* LOGIN REDIRECT */}
                            <div className="flex flex-wrap items-center justify-center gap-1 pt-3 text-sm">
                                <p className="text-slate-500">
                                    Already Have an Account?
                                </p>
                                <p onClick={() => navigate("/login")} className="font-bold text-indigo-600 transition-colors hover:text-indigo-800 cursor-pointer">
                                    Login Now
                                </p>
                            </div>

                        </form>
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="relative hidden min-h-[650px] overflow-hidden bg-indigo-950 lg:block">

                    {/* BACKGROUND IMAGE */}
                    <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&auto=format&fit=crop&q=85" alt="Friends connecting and sharing moments" className="absolute inset-0 h-full w-full object-cover" />

                    {/* IMAGE OVERLAY */}
                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/95 via-indigo-950/35 to-indigo-950/20" />

                    {/* IMAGE CONTENT */}
                    <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md">
                            <i className="ri-chat-smile-3-line text-3xl" />
                        </div>

                        <p className="max-w-md text-3xl font-extrabold leading-tight text-white xl:text-4xl">
                            Stay Connected, Share Every Moment.
                        </p>

                        <p className="mt-4 max-w-md text-sm leading-7 text-indigo-100">
                            Connect, chat, and share moments with your best friends — wherever they are.
                        </p>
                    </div>
                </div>

            </div>
        </main>
    );
};

export default Signup;
