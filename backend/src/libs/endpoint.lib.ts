import { Express } from "express";
import { catchErrorConsole } from "../utils/console-error.util";

import authRouter from "../router/auth.router";
import postRouter from "../router/post.router";
import friendRouter from "../router/friend.router";
import chatRouter from "../router/chat.router";
import twilioRouter from "../router/twilio.router";

const prefix = "/api";

export const endpoints = (app: Express) => {
    try {

        app.use(`${prefix}/auth`, authRouter);
        app.use(`${prefix}/content`, postRouter);
        app.use(`${prefix}/friend`, friendRouter);
        app.use(`${prefix}/chat`, chatRouter);
        app.use(`${prefix}/twilio`, twilioRouter);

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchErrorConsole("Endpoint", err.message);
            return;
        };
    }
};