import type { LoadingProps } from "../../interface/shared/lazy-loading.interface";

const Loading = ({ message = "Loading...", fullScreen = true }: LoadingProps) => {
    return (
        <div className={`${fullScreen ? "min-h-dvh" : "min-h-[200px]"} w-full flex flex-col items-center justify-center gap-4 bg-gray-50`}>

            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-purple-100" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-700 animate-spin" />
            </div>

            <p className="text-sm font-medium text-gray-500 animate-pulse">
                {message}
            </p>
        </div>
    );
};

export default Loading;
