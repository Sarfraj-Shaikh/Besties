// chat.socket.ts
import { Server } from "socket.io";
import { createChat } from "../controller/chat.controller";
import { catchErrorConsole } from "../utils/console-error.util";

const chatSocket = (io: Server) => {
    io.on("connection", (socket) => {

        socket.on("message", async (payload) => {
            try {
                // SAVE MESSAGE IN DATABASE
                const chat = await createChat({
                    from: socket.data.userId,
                    to: payload.to,
                    message: payload.message,
                });

                // SEND SAVED MESSAGE TO RECEIVER
                io.to(payload.to).emit("message", chat);

            } catch (err: unknown) {
                if (err instanceof Error) {
                    catchErrorConsole("Chat Socket", err.message);
                }
            }
        });
    });
};

export default chatSocket;