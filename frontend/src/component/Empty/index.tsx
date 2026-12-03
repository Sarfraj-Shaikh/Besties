
const Empty = () => {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">

            {/* EMPTY ICON */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400">
                <i className="ri-inbox-line text-xl" />
            </div>

            {/* EMPTY MESSAGE */}
            <p className="mt-2 text-xs font-semibold text-slate-500">
                No Data
            </p>

        </div>
    );
};

export default Empty;
