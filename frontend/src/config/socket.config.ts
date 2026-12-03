import { io } from "socket.io-client";
const serverURI = import.meta.env.VITE_SERVER_URI;

if (!serverURI) {
    throw new Error("Server URL Not Found In .env")
};

const socket = io(serverURI, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    autoConnect: true,
});

export default socket;