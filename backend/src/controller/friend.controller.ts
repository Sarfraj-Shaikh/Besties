import { Request, Response } from "express";
import { JwtUserPayloadType } from "../interface/controller/user.interface";
import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import { catchError } from "../utils/error-handler.util";
import Friend from "../model/friend.model";
import mongoose from "mongoose";
import User from "../model/user.model";

// ADD NEW FRIEND
export const addFriend = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        // FORM DATA
        const { friendId } = req.body;

        const alreadyFriend = await Friend.findOne({ user: userId, friend: friendId });

        if (alreadyFriend) {
            return sendResponse(res, 409, {
                success: true,
                message: capitalize("Friend Request Already Sent"),
            });
        };

        await Friend.create({
            user: userId,
            friend: friendId,
        });

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Friend Request Sent Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Add Friend Failed");
        };
    }
};

// SUGGESTED FRIENDS LISTS
export const suggestedFriends = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        // GET ALL SENT AND RECEIVED FRIEND REQUESTS
        const existingFriends = await Friend
            .find({ $or: [{ user: userId }, { friend: userId }] })
            .select("user friend");

        // EXCLUDE BOTH SENT AND RECEIVED REQUEST USERS
        const excludedUserIds = existingFriends.map((item) =>
            item.user.toString() === userId.toString()
                ? item.friend
                : item.user
        );

        // SUGGESTED FRIENDS
        const suggestedFriends = await User.find({
            _id: {
                $nin: [userId, ...excludedUserIds]
            }
        });

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Suggested Friends Fetch Successfully"),
            suggestedFriends,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Friends Suggestions Fetch Failed");
        };
    }
};

// ALL REQUEST LISTS
export const friendRequests = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        const requests = await Friend.find({ friend: userId, status: "requested" }).populate("user");

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Friend Requests Fetch Successfully"),
            requests,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Friends Requests Fetch Failed");
        };
    }
};

// ACCEPT FRIEND REQUEST
export const acceptFriendRequest = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Friend ID Is Required"),
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Friend ID"),
            });
        };

        // UPDATE FRIEND REQUEST STATUS
        const friend = await Friend.findByIdAndUpdate(
            { _id: id },
            { $set: { status: "accepted" } },
            { new: true, runValidators: true, },
        )

        // FRIEND REQUEST NOT FOUND
        if (!friend) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Friend Not Found"),
            });
        };

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Friend Request Accepted Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Friend Request Accept Failed");
        };
    }
};

// FETCH/READ ALL FRIENDS
export const fetchFriends = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        const friends = await Friend.find({
            status: "accepted",
            $or: [{ user: userId }, { friend: userId }]
        }).populate("user").populate("friend");

        const modified = friends.map((item: any) => {
            const isUser = item.user?._id.toString() === userId
            return {
                _id: item._id,
                friend: isUser ? item.friend : item.user,
                status: item.status,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt
            }
        });

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Friends Fetch Successfully"),
            friends: modified,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Friends Fetch Failed");
        };
    }
};

// ACCEPT FRIEND REQUEST
export const deleteFriend = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Friend ID Is Required"),
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Friend ID"),
            });
        };

        // DELETE FROM FRIENDS
        const friend = await Friend.findByIdAndDelete(id);

        // FRIEND NOT FOUND
        if (!friend) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Friend Not Found"),
            });
        };

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Removed From Friends Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Delete Friend Failed");
        };
    }
};