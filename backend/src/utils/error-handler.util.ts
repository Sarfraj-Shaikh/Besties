import { Response } from "express";
import { catchErrorConsole } from "./console-error.util";

const defaultError = "Internal Server Error";
const defaultCustomError = "Internally Error Occurred";
const defaultStatusCode = 500;

export const catchError = (
    res: Response,
    err: string = defaultError,
    customError: string = defaultCustomError,
    status: number = defaultStatusCode,
) => {
    try {
        const isDevelopmentMode = process.env.NODE_ENV === "development";

        return res.status(status).json({
            success: false,
            message: isDevelopmentMode ? err : customError
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchErrorConsole("Error Handler (Catch Error) - Util", err.message);
            return;
        };
    }
};