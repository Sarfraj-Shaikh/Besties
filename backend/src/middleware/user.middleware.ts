import { NextFunction, Request, Response } from "express";
import { catchError } from "../utils/error-handler.util";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import jwt from "jsonwebtoken";

// SIGNUP/REGISTER VALIDATION (MIDDLEWARE)
export const signupValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // REQUEST BODY MISSING
        if (!req.body) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Signup Request"),
            });
        };

        // VALIDATION
        const { fullname, email, mobile, password } = req.body;

        // FULL NAME VALIDATION
        if (!fullname || fullname.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Full Name Is Required"),
            });
        };

        // EMAIL ID VALIDATION
        if (!email || email.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Email ID Is Required"),
            });
        };

        // MOBILE NUMBER VALIDATION
        if (!mobile || mobile.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Mobile Number Is Required"),
            });
        };

        // PASSWORD VALIDATION
        if (!password || password.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Password Is Required"),
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Signup Validation Failed");
        };
    }
};

// LOGIN/SIGNIN VALIDATION (MIDDLEWARE)
export const loginValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // REQUEST BODY MISSING
        if (!req.body) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Login Request"),
            });
        };

        // VALIDATION
        const { email, password } = req.body;

        // EMAIL ID VALIDATION
        if (!email || email.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Email ID Is Required"),
            });
        };

        // PASSWORD VALIDATION
        if (!password || password.trim() === "") {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Password Is Required"),
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Login Validation Failed");
        };
    }
};

// VERIFY USER SESSION (MIDDLEWARE)
export const sessionValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const { token } = req.cookies;

        // TOKEN MISSING
        if (!token) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Access Denied, Token Is Missing"),
            });
        };

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string);

        // INVALID TOKEN
        if (!decodedToken) {
            return sendResponse(res, 401, {
                success: false,
                message: capitalize("Access Denied, Invalid Token"),
            });
        };

        next();

    } catch (err: unknown) {
        // JWT ERRORS
        if (err instanceof jwt.JsonWebTokenError) {
            return sendResponse(res, 401, {
                success: false,
                message: capitalize("Access Denied, Invalid Token"),
            });
        }

        if (err instanceof jwt.TokenExpiredError) {
            return sendResponse(res, 401, {
                success: false,
                message: capitalize("Session Expired, Please Login Again"),
            });
        };

        // SYSTEM ERRORS
        if (err instanceof Error) {
            return catchError(res, err.message, "Session Validation Failed");
        };
    }
};