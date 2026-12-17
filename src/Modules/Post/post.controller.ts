import { Router, Request, Response } from "express";
import { Types } from "mongoose";
import { authenticate } from "../../Middlewares/authentication.middleware.js";
import { multerUpload } from "../../Middlewares/multer.middleware.js";
import { responseFormatter } from "../../Middlewares/response-handler-middleware.js";
import postServices from "../Post/post.service.js"
import { authorize } from "../../Middlewares/authorization.middleware.js";
import { roleEnum } from "../../Commen/Types/Enum/all.enums.js";

const postController = Router();

// Add Post
postController.post(
  "/creat-post",
  authenticate,
  multerUpload.array("images", 10),
  responseFormatter(async (req: Request, res: Response) => {
    const post = await postServices.addPost(
       req.body,
      req.files as Express.Multer.File[] || [],
      req.authUser,
    );

    return {
      message: "Post Created Successfully",
      data: post,
      status: 201,
    };
  }),
);

// Edit Post
postController.patch(
  "/:postId",
  authenticate,
  authorize([roleEnum.user]),
  multerUpload.array("images", 10),
  responseFormatter(async (req: Request, res: Response) => {
    const postId = new Types.ObjectId(req.params.postId as string);

    const updatedPost = await postServices.editPost(
      postId,
      req.authUser!._id,
      {
        content: req.body.content,
        tags: req.body.tags ? JSON.parse(req.body.tags) : undefined,
      },
      (req.files as Express.Multer.File[]) || [],
    );

    return {
      message: "Post Updated Successfully",
      data: updatedPost,
      status: 200,
    };
  }),
);

// Get All Posts - Home Page
postController.get(
  "/get-posts",
  authenticate,
  authorize([roleEnum.admin]),
  responseFormatter(async (req: Request, res: Response) => {
    const posts = await postServices.getAllPosts(req.authUser!._id);

    return {
      message: "Get All Posts Successfully",
      data: posts,
      status: 200,
    };
  }),
);

// Get My Posts
postController.get(
  "/my-posts",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const posts = await postServices.getMyPosts(req.authUser!._id);

    return {
      message: "Get My Posts Successfully",
      data: posts,
      status: 200,
    };
  }),
);

// Get User Posts
postController.get(
  "/user/:userId",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const userId = new Types.ObjectId(req.params.userId as string);

    const posts = await postServices.getUserPosts(userId);

    return {
      message: "Get User Posts Successfully",
      data: posts,
      status: 200,
    };
  }),
);

// Hide Post
postController.patch(
  "/hide/:postId",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const postId = new Types.ObjectId(req.params.postId as string);

    const post = await postServices.hidePost(postId, req.authUser!._id);

    return {
      message: "Post Hidden Successfully",
      data: post,
      status: 200,
    };
  }),
);

// Report Post
postController.post(
  "/report/:postId",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const postId = new Types.ObjectId(req.params.postId as string);

    const result = await postServices.reportPost(
      postId,
      req.authUser!._id,
      req.body.reason,
    );

    return {
      message: "Post Reported Successfully",
      data: result,
      status: 201,
    };
  }),
);

// Delete Post
postController.delete(
  "/:postId",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const postId = new Types.ObjectId(req.params.postId as string);

    const deletedPost = await postServices.deletePost(
      postId,
      req.authUser!._id,
    );

    return {
      message: "Post Deleted Successfully",
      data: deletedPost,
      status: 200,
    };
  }),
);

export default postController;
