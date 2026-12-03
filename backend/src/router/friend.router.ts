import { Router } from "express";
const friendRouter = Router();

// MIDDLEWARES
import { addFriendValidation } from "../middleware/friend.middleware";
import { sessionValidation } from "../middleware/user.middleware";

// CONTROLLERS
import { acceptFriendRequest, addFriend, deleteFriend, fetchFriends, friendRequests, suggestedFriends } from "../controller/friend.controller";

// ROUTES
friendRouter.post("/add", sessionValidation, addFriendValidation, addFriend);
friendRouter.get("/suggestion", sessionValidation, suggestedFriends);
friendRouter.get("/requests", sessionValidation, friendRequests);
friendRouter.put("/request/:id", sessionValidation, acceptFriendRequest);
friendRouter.get("/", sessionValidation, fetchFriends);
friendRouter.delete("/:id", sessionValidation, deleteFriend);

export default friendRouter;