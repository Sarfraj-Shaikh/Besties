import { Router } from "express";
const chatRouter = Router();

// MIDDLEWARES
import { sessionValidation } from "../middleware/user.middleware";

// CONTROLLERS
import { fetchChats } from "../controller/chat.controller";

// ROUTES
chatRouter.get("/:to", sessionValidation, fetchChats);

export default chatRouter;