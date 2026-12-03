import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import { catchError } from "../utils/error-handler.util";

// CREATE POST (VALIDATION/MIDDLEWARE)
export const createPostValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // REQUEST BODY MISSING
        if (!req.body) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Create Post Request"),
            });
        };

        // VALIDATION
        const { message } = req.body;

        // CONTENT (MESSAGE) VALIDATION
        if (!message || message.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Content Is Required"),
            });
        };

        if (message.length < 5) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Minimum 5 Characters Content Required"),
            });
        };

        if (message.length > 500) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Content Exceeds The 500 Characters Limit"),
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Create Post Validation Failed");
        };
    }
};