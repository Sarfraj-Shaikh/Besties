import { Request, Response } from "express";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import { catchError } from "../utils/error-handler.util";
import twilio from "twilio";

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

// GET TURN SERVER USING TWILIO
export const fetchTurnServer = async (req: Request, res: Response) => {
    try {

        // GET TURN SERVER
        const { iceServers } = await client.tokens.create();

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Posts Fetched Successfully"),
            iceServers,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Fetch Twilio - Trun Server Failed");
        };
    }
};
