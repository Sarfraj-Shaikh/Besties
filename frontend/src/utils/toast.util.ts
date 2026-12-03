import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { capitalize } from "./reusable.util";

// CUSTOM ERROR TOAST
export const errToast = (error: string) => {
    toast.error(capitalize(error));
};

// CUSTOM SUCCESS TOAST
export const successToast = (message: string) => {
    toast.success(capitalize(message));
};

// CHECK IS AXIOS ERROR
export const checkAxiosError = (err: unknown): boolean => {
    if (isAxiosError(err)) {
        if (err.response) {
            toast.error(capitalize(err.response?.data?.message || err.response?.status));
        } else if (err.request) {
            toast.error(capitalize("Network Error"));
        } else {
            toast.error(capitalize(err.message));
        }

        return true;
    }

    return false;
};