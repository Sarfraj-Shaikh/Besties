import { Request, Response } from "express";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import { catchError } from "../utils/error-handler.util";
import jwt from "jsonwebtoken";
import { JwtUserPayloadType } from "../interface/controller/user.interface";
import Posts from "../model/post.model";
import mongoose from "mongoose";

// CREATE NEW POST
export const createPost = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        // FORM DATA
        const { image, message } = req.body;

        await Posts.create({
            user: userId,
            content: {
                image: image ? image : null,
                message,
            },
        });

        return sendResponse(res, 201, {
            success: true,
            message: capitalize("Post Created Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Create Post Failed");
        };
    }
};

// FETCH ALL MY POST
export const fetchMyPost = async (req: Request, res: Response) => {
    try {
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        const allPosts = await Posts
            .find({ user: userId })
            .populate("user")
            .sort({ createdAt: -1 })
            .lean();

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Posts Fetched Successfully"),
            allPosts,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Fetch My Posts Failed");
        };
    }
};

// FETCH ALL MY POST
export const fetchPosts = async (req: Request, res: Response) => {
    try {
        const allPosts = await Posts
            .find()
            .populate("user")
            .sort({ createdAt: -1 })
            .lean();

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Posts Fetched Successfully"),
            allPosts,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Fetch Posts Failed");
        };
    }
};

// UPDATE POST
export const updatePost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Post ID Is Required"),
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Post ID"),
            });
        };

        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        const post = await Posts.findOne({ user: userId, _id: id });

        if (!post) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Post Not Found"),
            });
        };

        // FORM DATA
        const { image, message } = req.body;

        const updatedPost = await Posts.findByIdAndUpdate(
            id,
            { content: { image, message } },
            { new: true, runValidators: true, },
        )

        if (!updatedPost) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Cannot Update Post"),
            });
        };

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Posts Updated Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Update Post Failed");
        };
    }
};

// DELETE POST
export const deletePost = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Post ID Is Required"),
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Post ID"),
            });
        };

        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const userId = decodedToken?.id;

        const post = await Posts.findOne({ user: userId, _id: id });

        if (!post) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Post Not Found"),
            });
        };

        const deletedPost = await Posts.findByIdAndDelete(id)

        if (!deletedPost) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Cannot Delete Post"),
            });
        };

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Posts Deleted Successfully"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Delete Post Failed");
        };
    }
};