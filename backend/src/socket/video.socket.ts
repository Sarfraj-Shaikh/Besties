import { Server } from "socket.io";
import { catchErrorConsole } from "../utils/console-error.util";

const videoSocket = (io: Server) => {
    io.on("connection", (socket) => {
        try {

            // OFFER EVENT
            socket.on("offer", ({ offer, to, from, type }) => {
                if (!from) {
                    console.error("Video Call Sender Not Found:", socket.id);
                    return;
                };

                from.socketId = socket.id;
                io.to(to).emit("offer", { offer, from, type });
            });

            // GET CANDIDATE
            socket.on("candidate", ({ candidate, to }) => {
                io.to(to).emit("candidate", { candidate, from: socket.id })
            });

            // ANSWER CALL
            socket.on("answer", ({ answer, to }) => {
                io.to(to).emit("answer", { answer, from: socket.id });
            });

            // REJECT/END CALL
            socket.on("end", ({ to }) => {
                io.to(to).emit("end", { from: socket.id });
            });

            // DISCONNECT
            socket.on("disconnect", () => {
                console.log("User Disconnected");
            });

        } catch (err: unknown) {
            if (err instanceof Error) {
                catchErrorConsole("Video Socket", err.message);
            };
        }
    });
};

export default videoSocket;