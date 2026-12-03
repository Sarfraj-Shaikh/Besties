import mongoose, { Schema, model } from "mongoose";

const chatSchema = new Schema({
    from: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "User ID Is Required"],
    },

    to: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "Friend ID Is Required"],
    },

    message: {
        type: String,
        required: [true, "Message Is Required"],
        trim: true,
        lowercase: true,
    },

}, { timestamps: true });

const Chat = model("Chat", chatSchema);
export default Chat;