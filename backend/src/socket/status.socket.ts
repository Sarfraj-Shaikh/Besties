import { Server } from "socket.io";
import { catchErrorConsole } from "../utils/console-error.util";
import * as cookie from "cookie"
import jwt from "jsonwebtoken";
import { JwtUserPayloadType } from "../interface/controller/user.interface";

const onlineUsers = new Map()

const statusSocket = (io: Server) => {
    io.on("connection", (socket) => {
        try {
            // PARSE RAW COOKIE
            const rawCookie = socket.handshake.headers.cookie || "";
            const cookies = cookie.parseCookie(rawCookie)
            const token = cookies.token;

            // TOKEN NOT FOUND
            if (!token) {
                throw new Error("Access Denied. Token Not Found");
            };

            // DECODE TOKEN
            const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtUserPayloadType;

            // INVALID TOKEN
            if (!decodedToken) {
                throw new Error("Access Denied. Invalid Token");
            };

            // SET AUTHENTICATED USER ID
            const userId = String(decodedToken.id);
            socket.data.userId = userId;

            // JOIN USER ROOM
            socket.join(userId);

            // STORE ONLINE USER
            onlineUsers.set(
                socket.id,
                {
                    _id: userId,
                    fullname: decodedToken.fullname,
                    profileImg: decodedToken.profileImg,
                }
            );

            // SEND ONLINE USERS
            const emitOnlineUsers = () => {
                const uniqueUsers = Array.from(
                    new Map(
                        Array.from(onlineUsers.values()).map(user => [
                            user._id,
                            user
                        ])
                    ).values()
                );

                io.emit("online", uniqueUsers);
            };

            emitOnlineUsers();

            // IF USER/CLIENT REQUEST ONLINE LIST
            socket.on("get-online", () => {
                emitOnlineUsers();
            });

            // IF USER DISCONNECT
            socket.on("disconnect", () => {
                onlineUsers.delete(socket.id);
                emitOnlineUsers();
            });

        } catch (err: unknown) {
            if (err instanceof Error) {
                catchErrorConsole("Status Socket", err.message);
                socket.disconnect();
            };
        }
    })
};

export default statusSocket;