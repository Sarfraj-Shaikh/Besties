import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import mongoose from "mongoose";
import { catchError } from "../utils/error-handler.util";

// ADD FRIEND (VALIDATION/MIDDLEWARE)
export const addFriendValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // REQUEST BODY MISSING
        if (!req.body) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Add Friend Request"),
            });
        };

        // VALIDATION
        const { friendId } = req.body;

        // CONTENT (MESSAGE) VALIDATION
        if (!friendId || friendId.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Friend ID Is Required"),
            });
        };

        if (!mongoose.isValidObjectId(friendId)) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Friend ID"),
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Add Friend Validation Failed");
        };
    }
};