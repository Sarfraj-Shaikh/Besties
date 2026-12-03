import mongoose, { Schema, model } from "mongoose";

const friendSchema = new Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "User ID Is Required"],
    },

    friend: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "Friend ID Is Required"],
    },

    status: {
        type: String,
        enum: ['requested', 'accepted'],
        default: 'requested'
    }

}, { timestamps: true });

const Friend = model("Friend", friendSchema);
export default Friend;