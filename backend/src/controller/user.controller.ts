import { Request, Response } from "express";
import { catchError } from "../utils/error-handler.util";
import User from "../model/user.model";
import { sendResponse } from "../utils/response.util";
import { capitalize } from "../utils/reusable.util";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JwtUserPayloadType } from "../interface/controller/user.interface";

// CREATE USER ACCOUNT (SIGNUP/REGISTER)
export const signup = async (req: Request, res: Response) => {
    try {
        // FORM DATA
        const { fullname, email, mobile, password } = req.body;

        const user = await User.findOne({ $or: [{ email }, { mobile }] });

        // USER ALREADY EXISTS
        if (user) {
            return sendResponse(res, 409, {
                success: false,
                message: capitalize("Email Or Mobile Already Exists"),
            });
        };

        const hashPassword = await bcrypt.hash(password, 12);

        await User.create({
            fullname,
            email,
            mobile,
            password: hashPassword,
        });

        return sendResponse(res, 201, {
            success: true,
            message: capitalize("Signup Success"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Signup Failed");
        };
    }
};

// LOGIN/SIGN-IN USER ACCOUNT
export const login = async (req: Request, res: Response) => {
    try {

        // FORM DATA
        const { email, password } = req.body;

        // FIND USER ACCOUNT
        const user = await User.findOne({ email }).select("+password");

        // ACCOUNT NOT FOUND
        if (!user) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Email or Password"),
            });
        };

        const isPassMatch = await bcrypt.compare(password, user.password);

        // WRONG PASSWORD
        if (!isPassMatch) {
            return sendResponse(res, 400, {
                success: false,
                message: capitalize("Invalid Email or Password"),
            });
        };

        // JWT TOKEN PAYLOAD
        const payload = {
            profileImg: user.profileImg,
            fullname: user.fullname,
            email: user.email,
            id: user._id,
            mobile: user.email,
        };

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET as string,
            { expiresIn: process.env.JWT_EXPIRY as jwt.SignOptions["expiresIn"] }
        );

        // COOKIE EXPIRY
        const cookieExpiry = 7 * 24 * 60 * 60 * 1000 // 7 Days

        // SET TOKEN COOKIE
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: cookieExpiry,
            path: "/",
        });

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Login Success"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Login Failed");
        };
    }
};

// VERIFY USER SESSION
export const session = async (req: Request, res: Response) => {
    try {

        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

        const user = await User.findById(decodedToken?.id);

        // ACCOUNT NOT FOUND
        if (!user) {
            return sendResponse(res, 404, {
                success: false,
                message: capitalize("Account Not Found"),
            });
        };

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Session Verified"),
            session: decodedToken,
            user,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Session Failed");
        };
    }
};

// LOGOUT USER ACCOUNT
export const logout = async (req: Request, res: Response) => {
    try {

        res.clearCookie("token");

        return sendResponse(res, 200, {
            success: true,
            message: capitalize("Logout Success"),
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            catchError(res, err.message, "Logout Failed");
        };
    }
};