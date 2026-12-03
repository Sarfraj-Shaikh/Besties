
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { AllPostsInterface } from "../../../interface/app/all-post.interface";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { checkAxiosError, errToast, successToast } from "../../../utils/toast.util";
import api from "../../../utils/api-handler.util";

// CKEDITOR TOOLBAR
const toolbars: string[] = [
    "heading",
    "|",
    "bold",
    "italic",
    "|",
    "numberedList",
    "bulletedList",
    "|",
    "undo",
    "redo",
];

// STATIC POSTS
const staticPosts: AllPostsInterface[] = [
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
            message: "<p>Just completed a new full-stack social media project using React, Node.js, Express and MongoDB.</p>",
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
            fullname: "Sarfraj Shaikh",
            number: "USR001",
            mobile: "9876543210",
            profileImg: "https://i.pravatar.cc/150?img=12",
            createdAt: "2026-10-01T10:00:00.000Z",
            updatedAt: "2026-10-01T10:00:00.000Z",
        },
        content: {
            image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200",
            message: "<p>Consistency is the key to becoming a better developer. Keep learning and keep building!</p>",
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
            fullname: "Sarfraj Shaikh",
            number: "USR001",
            mobile: "9876543210",
            profileImg: "https://i.pravatar.cc/150?img=12",
            createdAt: "2026-10-01T10:00:00.000Z",
            updatedAt: "2026-10-01T10:00:00.000Z",
        },
        content: {
            image: "",
            message: "<p>Exploring new technologies and working on some exciting ideas. More updates coming soon!</p>",
        },
        likes: 56,
        dislikes: 1,
        comments: 8,
        createdAt: "2026-11-26T14:45:00.000Z",
        updatedAt: "2026-11-26T14:45:00.000Z",
    },
];

const MyPosts = () => {
    const [loading, setLoading] = useState(false);
    const [posts, setPosts] = useState<AllPostsInterface[]>(staticPosts);

    // MODAL STATES
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    // ACTION STATES
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // SELECTED POST
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

    // FORM DATA
    const [formData, setFormData] = useState({
        image: "",
        message: "",
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    // RESET FORM
    const resetForm = () => {
        setFormData({ image: "", message: "" });
        setSelectedPostId(null);
    };

    // OPEN ADD MODAL
    const openAddModal = () => {
        resetForm();
        setAddModalOpen(true);
    };

    // CLOSE ADD MODAL
    const closeAddModal = () => {
        if (isAdding) return;
        setAddModalOpen(false);
        resetForm();
    };

    // HANDLE IMAGE UPLOAD
    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            errToast("Please select a valid image");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            errToast("Image size should be less than 5MB");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                setFormData((prev) => ({
                    ...prev,
                    image: reader.result as string,
                }));
            }
        };

        reader.readAsDataURL(file);
        e.target.value = "";
    };

    // REMOVE IMAGE
    const removeImage = () => {
        setFormData((prev) => ({ ...prev, image: "" }));
    };

    // FORM VALIDATION
    const validateForm = () => {
        if (!formData.message.trim()) {
            errToast("Content Is Required");
            return false;
        }

        return true;
    };

    // HANDLE ADD POST
    const handleSubmit = async () => {
        if (!validateForm()) return;
        await addPost();
    };

    // ADD POST
    const addPost = async () => {
        try {
            setIsAdding(true);

            const payload = {
                image: formData.image,
                message: formData.message,
            };

            const { data } = await api.post("/api/content/post", payload);
            successToast(data.message);

            setAddModalOpen(false);
            resetForm();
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

    // OPEN EDIT MODAL
    const openEditModal = (post: AllPostsInterface) => {
        setSelectedPostId(post._id);
        setFormData({
            image: post.content.image,
            message: post.content.message,
        });
        setEditModalOpen(true);
    };

    // EDIT POST
    const editPost = async () => {
        if (!validateForm() || !selectedPostId) return;

        try {
            setIsEditing(true);

            const payload = {
                image: formData.image,
                message: formData.message,
            };

            const { data } = await api.put(`/api/content/post/${selectedPostId}`, payload);
            successToast(data.message);

            setEditModalOpen(false);
            resetForm();
            window.location.reload();

        } catch (err: unknown) {
            // AXIOS ERRORS
            if (checkAxiosError(err)) return;

            // SYSTEM ERRORS
            if (err instanceof Error) {
                return errToast(err.message);
            }
        } finally {
            setIsEditing(false);
        }
    };

    // OPEN DELETE MODAL
    const openDeleteModal = (id: string) => {
        setSelectedPostId(id);
        setDeleteModalOpen(true);
    };

    // HANDLE DELETE POST
    const handleDelete = async () => {
        if (!selectedPostId) return;

        try {
            setIsDeleting(true);

            const { data } = await api.delete(`/api/content/post/${selectedPostId}`);
            successToast(data.message);

            setDeleteModalOpen(false);
            setSelectedPostId(null);
            window.location.reload();

        } catch (err: unknown) {
            // AXIOS ERRORS
            if (checkAxiosError(err)) return;

            // SYSTEM ERRORS
            if (err instanceof Error) {
                return errToast(err.message);
            }
        } finally {
            setIsDeleting(false);
        }
    };

    // FORMAT DATE
    const formatDate = (date: string | Date) => {
        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(new Date(date));
    };

    // FETCH ALL DATA
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const { data } = await api.get("/api/content/my-posts");
                setPosts(data?.allPosts);

            } catch (err: unknown) {
                setPosts([]);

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
    }, [])

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 pb-24">

            {/* PAGE HEADER */}
            <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-600">
                            <i className="ri-file-list-3-line" />
                        </span>
                        <span className="text-sm font-semibold text-indigo-600">Your Activity</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">My Posts</h1>
                    <p className="mt-1 text-sm text-slate-500">Manage your posts and track your engagement.</p>
                </div>

                <button type="button" onClick={openAddModal} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 cursor-pointer">
                    <i className="ri-add-line text-lg" />
                    Create Post
                </button>
            </section>

            {/* POST SUMMARY */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-600">
                        <i className="ri-file-text-line" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{posts.length}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Total Posts</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                        <i className="ri-thumb-up-line" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{posts.reduce((sum, post) => sum + post.likes, 0)}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Total Likes</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-lg text-rose-600">
                        <i className="ri-thumb-down-line" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{posts.reduce((sum, post) => sum + post.dislikes, 0)}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Total Dislikes</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-lg text-sky-600">
                        <i className="ri-chat-3-line" />
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{posts.reduce((sum, post) => sum + post.comments, 0)}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Total Comments</p>
                </div>
            </section>

            {/* POSTS SECTION */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Your Posts
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500 capitalize">
                            {posts.length} posts published
                        </p>
                    </div>
                </div>

                {/* LOADING STATE */}
                {loading && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
                        <i className="ri-loader-4-line animate-spin text-3xl text-indigo-600" />
                        <p className="mt-3 text-sm text-slate-500 capitalize">
                            Loading your posts...
                        </p>
                    </div>
                )}

                {/* EMPTY STATE */}
                {!loading && posts.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl text-indigo-500">
                            <i className="ri-file-list-3-line" />
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            No Posts Yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                            You haven't shared anything yet. Create your first post and let your community know what's happening.
                        </p>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 cursor-pointer"
                        >
                            <i className="ri-add-line" />
                            Create Your First Post
                        </button>
                    </div>
                )}

                {/* POSTS LIST */}
                {!loading && posts.map((item) => (
                    <article key={item._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

                        {/* POST HEADER */}
                        <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                            <div className="flex min-w-0 items-center gap-3">
                                {/* PROFILE IMAGE */}
                                <img
                                    src={item?.user?.profileImg || "/assets/default-avatar.webp"}
                                    alt={item.user.fullname || "Profile"}
                                    className="h-11 w-11 rounded-full border border-slate-200 object-cover"
                                    loading="lazy"
                                />

                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-bold text-slate-900 capitalize">
                                        {item?.user?.fullname || ""}
                                    </h3>

                                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                        <i className="ri-calendar-line" />
                                        {formatDate(item.createdAt)}
                                        <span className="mx-1">·</span>
                                        <i className="ri-global-line" />
                                        Public
                                    </p>
                                </div>
                            </div>

                            {/* POST ACTIONS */}
                            <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEditModal(item)}
                                    title="Edit Post"
                                    aria-label="Edit Post"
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                                >
                                    <i className="ri-edit-line text-lg" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => openDeleteModal(item._id)}
                                    title="Delete Post"
                                    aria-label="Delete Post"
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                >
                                    <i className="ri-delete-bin-line text-lg" />
                                </button>
                            </div>
                        </div>

                        {/* POST CONTENT */}
                        <div className="px-4 pb-4 sm:px-5">
                            <div
                                className="break-words capitalize text-sm leading-7 text-slate-700 [&_a]:text-indigo-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-200 [&_blockquote]:pl-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                                dangerouslySetInnerHTML={{ __html: item?.content?.message }}
                            />
                        </div>

                        {/* POST IMAGE */}
                        {item?.content?.image && (
                            <div className="overflow-hidden border-y border-slate-100 bg-slate-50">
                                <img
                                    src={item?.content?.image}
                                    alt="Post attachment" loading="lazy"
                                    className="max-h-[280px] w-full object-cover"
                                />
                            </div>
                        )}

                        {/* POST STATISTICS */}
                        <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/70">
                            <div className="flex items-center justify-center gap-2 px-2 py-4">
                                <i className="ri-thumb-up-line text-lg text-emerald-600" />
                                <div>
                                    <p className="text-sm font-bold text-slate-900">
                                        {item.likes}
                                    </p>
                                    <p className="text-[11px] text-slate-500">Likes</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-center gap-2 px-2 py-4">
                                <i className="ri-thumb-down-line text-lg text-rose-500" />
                                <div>
                                    <p className="text-sm font-bold text-slate-900">
                                        {item.dislikes}
                                    </p>
                                    <p className="text-[11px] text-slate-500">Dislikes</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-center gap-2 px-2 py-4">
                                <i className="ri-chat-3-line text-lg text-sky-600" />
                                <div>
                                    <p className="text-sm font-bold text-slate-900">
                                        {item.comments}
                                    </p>
                                    <p className="text-[11px] text-slate-500">Comments</p>
                                </div>
                            </div>
                        </div>

                        {/* POST FOOTER */}
                        <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
                            <span className="text-xs text-slate-400">
                                Post ID: {item._id}
                            </span>
                        </div>
                    </article>
                ))}
            </section>

            {/* FLOATING CREATE BUTTON */}
            <button
                type="button"
                onClick={openAddModal}
                title="Create Post"
                aria-label="Create Post"
                className="fixed bottom-6 right-8 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-1 hover:bg-indigo-700 cursor-pointer sm:bottom-8 sm:right-90"
            >
                <i className="ri-add-line" />
            </button>

            {/* ADD POST MODAL */}
            {addModalOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={closeAddModal}>
                    <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>

                        {/* MODAL HEADER */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Create a Post</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Share something with your community</p>
                            </div>
                            <button type="button" onClick={closeAddModal} disabled={isAdding} className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed cursor-pointer">
                                <i className="ri-close-line text-xl" />
                            </button>
                        </div>

                        {/* MODAL BODY */}
                        <div className="space-y-5 p-5 sm:p-6">

                            {/* IMAGE UPLOAD */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Post Image <span className="font-normal text-slate-400">(Optional)</span></label>

                                {formData.image ? (
                                    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                        <img src={formData.image} alt="Image Preview" className="max-h-64 w-full object-contain" />
                                        <button type="button" onClick={removeImage} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white transition hover:bg-rose-600 cursor-pointer">
                                            <i className="ri-delete-bin-line" />
                                        </button>
                                    </div>
                                ) : (
                                    <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-9 transition hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer">
                                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-2xl text-indigo-600">
                                            <i className="ri-image-add-line" />
                                        </span>
                                        <span className="mt-3 text-sm font-semibold text-slate-700">Select an Image</span>
                                        <span className="mt-1 text-xs text-slate-400">PNG, JPG or WEBP · Max 5MB</span>
                                    </button>
                                )}

                                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
                            </div>

                            {/* POST EDITOR */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">What's on your mind?</label>
                                <div className="overflow-hidden rounded-xl border border-slate-200 [&_.ck-editor__editable]:min-h-[250px] [&_.ck-editor__editable]:max-h-[250px] [&_.ck-editor__editable]:overflow-y-auto [&_.ck-editor__editable]:px-4 [&_.ck-editor__editable]:py-3">
                                    <CKEditor
                                        editor={ClassicEditor as any}
                                        data={formData.message}
                                        config={{ toolbar: toolbars }}
                                        onChange={(_, editor) => setFormData((prev) => ({ ...prev, message: editor.getData() }))}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* MODAL FOOTER */}
                        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                            <button type="button" onClick={closeAddModal} disabled={isAdding} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed cursor-pointer">
                                Cancel
                            </button>
                            <button type="button" onClick={handleSubmit} disabled={isAdding} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer">
                                {isAdding ? <i className="ri-loader-4-line animate-spin" /> : <i className="ri-send-plane-fill" />}
                                {isAdding ? "Publishing..." : "Publish Post"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT POST MODAL */}
            {editModalOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !isEditing && setEditModalOpen(false)}>
                    <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>

                        {/* MODAL HEADER */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Edit Your Post</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Update your post content and image</p>
                            </div>
                            <button type="button" onClick={() => setEditModalOpen(false)} disabled={isEditing} className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed cursor-pointer">
                                <i className="ri-close-line text-xl" />
                            </button>
                        </div>

                        {/* MODAL BODY */}
                        <div className="space-y-5 p-5 sm:p-6">

                            {/* IMAGE UPLOAD */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Post Image <span className="font-normal text-slate-400">(Optional)</span></label>
                                {formData.image ? (
                                    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                        <img src={formData.image} alt="Image Preview" className="max-h-64 w-full object-contain" />
                                        <button type="button" onClick={removeImage} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white transition hover:bg-rose-600 cursor-pointer">
                                            <i className="ri-delete-bin-line" />
                                        </button>
                                    </div>
                                ) : (
                                    <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-9 transition hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer">
                                        <i className="ri-image-add-line text-3xl text-indigo-600" />
                                        <span className="mt-2 text-sm font-semibold text-slate-700">Select an Image</span>
                                        <span className="mt-1 text-xs text-slate-400">PNG, JPG or WEBP · Max 5MB</span>
                                    </button>
                                )}
                                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
                            </div>

                            {/* POST EDITOR */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Post Content</label>
                                <div className="overflow-hidden rounded-xl border border-slate-200 [&_.ck-editor__editable]:min-h-40 [&_.ck-editor__editable]:px-4 [&_.ck-editor__editable]:py-3 [&_.ck-toolbar]:border-0 [&_.ck-toolbar]:border-b [&_.ck-toolbar]:border-slate-200">
                                    <CKEditor editor={ClassicEditor as any} data={formData.message} config={{ toolbar: toolbars }} onChange={(_, editor) => setFormData((prev) => ({ ...prev, message: editor.getData() }))} />
                                </div>
                            </div>
                        </div>

                        {/* MODAL FOOTER */}
                        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                            <button type="button" onClick={() => setEditModalOpen(false)} disabled={isEditing} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed cursor-pointer">
                                Cancel
                            </button>
                            <button type="button" onClick={editPost} disabled={isEditing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer">
                                {isEditing ? <i className="ri-loader-4-line animate-spin" /> : <i className="ri-save-line" />}
                                {isEditing ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        {/* DELETE ICON */}
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-rose-600">
                            <i className="ri-delete-bin-line" />
                        </div>

                        {/* DELETE CONTENT */}
                        <div className="mt-4 text-center">
                            <h2 className="text-lg font-bold text-slate-900">Delete This Post?</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">Are you sure you want to delete this post? This action cannot be undone.</p>
                        </div>

                        {/* DELETE ACTIONS */}
                        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
                            <button type="button" onClick={() => { setDeleteModalOpen(false); setSelectedPostId(null); }} disabled={isDeleting} className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed cursor-pointer">
                                Cancel
                            </button>
                            <button type="button" onClick={handleDelete} disabled={isDeleting} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer">
                                {isDeleting ? <i className="ri-loader-4-line animate-spin" /> : <i className="ri-delete-bin-line" />}
                                {isDeleting ? "Deleting..." : "Delete Post"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyPosts;
