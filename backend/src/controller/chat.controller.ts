import { Request, Response } from "express";
import { CreateChatInterface } from "../interface/socket/chat.socket";
import Chat from "../model/chat.model";
import { catchErrorConsole } from "../utils/console-error.util";
import { JwtUserPayloadType } from "../interface/controller/user.interface";
import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import { catchError } from "../utils/error-handler.util";
import mongoose from "mongoose";

// CREATE CHATS
export const createChat = async (payload: CreateChatInterface) => {
    try {
        const chat = await Chat.create(payload);
        return await Chat.findById(chat._id).populate("from", "fullname profileImg").lean();

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchErrorConsole("Chat Controller (Create)", err.message);
        };

        throw err;
    }
};

// FETCH/READ ALL CHATS
export const fetchChats = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        // ID IS REQUIRED
        if (!req.params.to) {
            return sendResponse(res, 400, {
                success: true,
                message: capitalize("Chat ID Is Required"),
            });
        };

        // INVALID ID
        if (!mongoose.isValidObjectId(req.params.to)) {
            return sendResponse(res, 400, {
                success: true,
                message: capitalize("Invalid Chat ID"),
            });
        };

        const chats = await Chat.find({
            $or: [
                { from: userId, to: req.params.to },
                { from: req.params.to, to: userId }
            ]
        }).populate("from").lean();

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Chats Fetch Successfully"),
            chats,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Fetch Chats Failed");
        };
    }
};