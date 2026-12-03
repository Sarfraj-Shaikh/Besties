import { Response } from "express";
import { catchErrorConsole } from "./console-error.util";

export const sendResponse = (res: Response, statusCode: number, data: object) => {
    try {
        
        res.status(statusCode).json(data);

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchErrorConsole("Send Response", err.message);
        };
    }
};