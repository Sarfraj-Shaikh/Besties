import "dotenv/config";

// SERVER + SOCKET.IO
import express from "express";
import { createServer } from 'http'
import { Server } from 'socket.io'
import statusSocket from "./socket/status.socket";

// CONFIGS
import corsConfig from "./config/cors.config";
import connectDB from "./config/db.config";

import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

// ENDPOINTS
import { endpoints } from "./libs/endpoint.lib";
import chatSocket from "./socket/chat.socket";
import videoSocket from "./socket/video.socket";

const app = express();
const server = createServer(app);

// SOCKET.IO CONNECTION
const io = new Server(server, { cors: corsConfig })
statusSocket(io);
chatSocket(io);
videoSocket(io);

// MIDDLEWARES
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors(corsConfig));

// COOKIES
app.use(cookieParser());

// DATABASE
connectDB();

// ROUTES
endpoints(app);

// 404 HANDLER
app.use((req, res) => {

    res.status(404).json({
        code: "INVALID_API",
        success: false,
        message: "Invalid Endpoint Request",
    });
});

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
    console.log(`SERVER IS RUNNING ON ${PORT}`);
});
