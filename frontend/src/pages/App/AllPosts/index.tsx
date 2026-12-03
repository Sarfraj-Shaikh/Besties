import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { checkAxiosError, errToast } from "../../../utils/toast.util";
import api from "../../../utils/api-handler.util";
import AllPostCard from "../../../component/AllPostCard";
import type { AllPostsInterface } from "../../../interface/app/all-post.interface";

const AllPosts = () => {
    const navigate = useNavigate();

    // ALL STATES
    const [posts, setPosts] = useState<AllPostsInterface[]>([
        {
            _id: "post_001",
            user: {
                fullname: "Sarfraj Shaikh",
                number: "USR001",
                mobile: "9876543210",
                profileImg: "https://i.pravatar.cc/150?img=12",
                createdAt: "2026-10-01T10:00:00.000Z",
                updatedAt: "2026-10-01T10:00:00.000Z",
            },
            content: {
                image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200",
                message: "Just completed a new full-stack social media project using React, Node.js, Express and MongoDB.",
            },
            likes: 125,
            dislikes: 3,
            comments: 24,
            createdAt: "2026-11-28T10:30:00.000Z",
            updatedAt: "2026-11-28T10:30:00.000Z",
        },
        {
            _id: "post_002",
            user: {
                fullname: "Aarav Patel",
                number: "USR002",
                mobile: "9876543211",
                profileImg: "https://i.pravatar.cc/150?img=11",
                createdAt: "2026-10-05T08:00:00.000Z",
                updatedAt: "2026-10-05T08:00:00.000Z",
            },
            content: {
                image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200",
                message: "Consistency is the key to becoming a better developer. Keep learning and keep building!",
            },
            likes: 89,
            dislikes: 2,
            comments: 15,
            createdAt: "2026-11-27T08:15:00.000Z",
            updatedAt: "2026-11-27T08:15:00.000Z",
        },
        {
            _id: "post_003",
            user: {
                fullname: "Priya Sharma",
                number: "USR003",
                mobile: "9876543212",
                profileImg: "https://i.pravatar.cc/150?img=47",
                createdAt: "2026-10-10T09:00:00.000Z",
                updatedAt: "2026-10-10T09:00:00.000Z",
            },
            content: {
                image: "",
                message: "Exploring new technologies and working on some exciting ideas. More updates coming soon!",
            },
            likes: 56,
            dislikes: 1,
            comments: 8,
            createdAt: "2026-11-26T14:45:00.000Z",
            updatedAt: "2026-11-26T14:45:00.000Z",
        },
        {
            _id: "post_004",
            user: {
                fullname: "Rahul Verma",
                number: "USR004",
                mobile: "9876543213",
                profileImg: "https://i.pravatar.cc/150?img=13",
                createdAt: "2026-10-15T11:00:00.000Z",
                updatedAt: "2026-10-15T11:00:00.000Z",
            },
            content: {
                image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
                message: "Sharing a few snapshots from my latest workspace setup. A clean workspace helps me stay focused.",
            },
            likes: 210,
            dislikes: 5,
            comments: 32,
            createdAt: "2026-11-25T11:20:00.000Z",
            updatedAt: "2026-11-25T11:20:00.000Z",
        },
    ]);
    const [loading, setLoading] = useState(true);

    // FETCH DATA
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const { data } = await api.get("/api/content/posts");
                setPosts(data.allPosts);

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

    // LOADING STATE
    if (loading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <i className="ri-loader-4-line animate-spin text-3xl" />
                </div>
                <p className="mt-5 text-base font-bold text-slate-800">
                    Loading...
                </p>
                <p className="mt-2 text-sm text-slate-500">
                    All posts are getting loaded. Please wait a few seconds.
                </p>
            </div>
        );
    }

    // NO DATA AVAILABLE
    if (posts.length === 0) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-10">

                    {/* EMPTY ICON */}
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600">
                        <i className="ri-inbox-2-line text-4xl" />
                    </div>

                    {/* EMPTY CONTENT */}
                    <div className="mt-6">
                        <p className="text-xl font-extrabold text-slate-900">
                            No Post Available
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            There are no posts available right now.
                        </p>
                    </div>

                    {/* ADD POST BUTTON */}
                    <button type="button" onClick={() => navigate("/app/my-posts")} className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 active:scale-95 cursor-pointer">
                        <i className="ri-add-line text-lg" />
                        <span>Add Post</span>
                    </button>

                </div>
            </div>
        );
    }

    return (
        <section className="mx-auto w-full">
            {/* PAGE HEADER */}
            <div className="mb-7">
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Community Feed
                </p>
                <p className="mt-1 text-sm text-slate-500">
                    Explore what's happening around your community.
                </p>
            </div>

            {/* ALL POSTS */}
            <div className="space-y-5">
                {posts.map((item) => (
                    <AllPostCard
                        key={item._id}
                        fullname={item.user?.fullname || "Community Member"}
                        id={item._id}
                        createdAt={item.createdAt}
                        image={item?.content?.image}
                        dp={item?.user?.profileImg}
                        content={item?.content?.message}
                        like={item.likes}
                        dislike={item.dislikes}
                        comment={item.comments}
                    />
                ))}
            </div>
        </section>
    );
};

export default AllPosts;
