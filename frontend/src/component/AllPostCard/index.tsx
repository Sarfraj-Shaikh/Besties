import moment from "moment";
import type { AllPostCardProps } from "../../interface/components/all-post-card.interface";

const AllPostCard = ({
    id,
    fullname,
    createdAt,
    image,
    dp,
    content,
    like,
    dislike,
    comment
}: AllPostCardProps) => {
    return (
        <article key={id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md">

            {/* PROFILE DETAILS */}
            <div className="flex items-center gap-3 p-4 sm:p-5">
                <img
                    src={dp || "/assets/default-avatar.webp"}
                    alt={fullname || "Profile"}
                    loading="lazy"
                    className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                />

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold capitalize text-slate-800">
                        {fullname}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <i className="ri-time-line text-sm" />
                        <span>{moment(createdAt).fromNow()}</span>
                    </p>
                </div>
            </div>

            {/* POST CONTENT */}
            <div>
                {image && (
                    <img
                        src={image}
                        alt="Content Image"
                        loading="lazy"
                        className="max-h-[300px] w-full bg-slate-50 object-cover"
                    />
                )}

                <div className="px-4 py-4 sm:px-5">
                    <div
                        className="break-words capitalize text-sm leading-7 text-slate-700 [&_a]:text-indigo-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-200 [&_blockquote]:pl-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            </div>

            {/* POST ACTIONS */}
            <div className="flex items-center gap-2 border-t border-slate-100 px-3 py-3 sm:gap-4 sm:px-5">

                {/* LIKE BUTTON */}
                <button type="button" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer">
                    <i className="ri-thumb-up-line text-lg" />
                    <span>{like}</span>
                </button>

                {/* DISLIKE BUTTON */}
                <button type="button" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500 cursor-pointer">
                    <i className="ri-thumb-down-line text-lg" />
                    <span>{dislike}</span>
                </button>

                {/* COMMENT BUTTON */}
                <button type="button" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer">
                    <i className="ri-chat-3-line text-lg" />
                    <span>{comment}</span>
                </button>

            </div>
        </article>
    );
};

export default AllPostCard;
