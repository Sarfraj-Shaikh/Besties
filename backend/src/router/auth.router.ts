import { Router } from "express";
const authRouter = Router();

// MIDDLEWARES
import { loginValidation, sessionValidation, signupValidation } from "../middleware/user.middleware";

// CONTROLLERS
import { login, logout, session, signup } from "../controller/user.controller";

// ROUTES
authRouter.post("/signup", signupValidation, signup);
authRouter.post("/login", loginValidation, login);
authRouter.get("/session", sessionValidation, session);
authRouter.get("/logout", logout);

export default authRouter;