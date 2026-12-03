import { Router } from "express";
const postRouter = Router();

// MIDDLEWARES
import { createPostValidation } from "../middleware/post.middleware";
import { sessionValidation } from "../middleware/user.middleware";

// CONTROLLERS
import { createPost, deletePost, fetchMyPost, fetchPosts, updatePost } from "../controller/post.controller";

// ROUTES
postRouter.post("/post", createPostValidation, createPost);
postRouter.get("/my-posts", sessionValidation, fetchMyPost);
postRouter.get("/posts", sessionValidation, fetchPosts);
postRouter.put("/post/:id", sessionValidation, createPostValidation, updatePost);
postRouter.delete("/post/:id", sessionValidation, deletePost);

export default postRouter;