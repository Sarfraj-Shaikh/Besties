import { Router } from "express";
const twilioRouter = Router();

// MIDDLEWARES
import { sessionValidation } from "../middleware/user.middleware";

// CONTROLLERS
import { fetchTurnServer } from "../controller/twilio.controller";

// ROUTES
twilioRouter.get("/turn-server", sessionValidation, fetchTurnServer);

export default twilioRouter;