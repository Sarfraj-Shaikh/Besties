import mongoose, { Schema, model } from "mongoose";

const postSchema = new Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "User ID Is Required"],
    },

    content: {
        image: {
            type: String,
            trim: true,
            default: null,
        },
        message: {
            type: String,
            trim: true,
            lowercase: true,
            required: [true, "Content Is Required"],
            minLength: [5, "Minimum 5 Characters Content Required"],
            maxLength: [500, "Content Exceeds The 500 Characters Limit"],
        },
    },

    likes: {
        type: Number,
        min: 0,
        default: 0,
    },

    dislikes: {
        type: Number,
        min: 0,
        default: 0,
    },

    comments: {
        type: Number,
        min: 0,
        default: 0,
    },

}, { timestamps: true });

const Posts = model("Post", postSchema);
export default Posts;