import { Router } from "express";
import postServices from "./post.service.js";
import { authorize } from "../../Middlewares/authorization.middleware.js";
import { multerUpload } from "../../Middlewares/multer.middleware.js";
import { roleEnum } from "../../Commen/Types/Enum/all.enums.js";
import { authenticate } from "../../Middlewares/authentication.middleware.js";
import { BadRequestException } from "../../Commen/Error/exception.error.js";
import { Types } from "mongoose";



const postController = Router();
postController.post(
  "/createPost",
  authenticate,
  multerUpload.array("images", 10),
  async (req, res) => {
    const post = await postServices.createPost(
      req.authUser._id,
      {
        content: req.body.content,
      },
      req.files as Express.Multer.File[],

    );

    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  },
);


// Get All Posts
postController.get("/", authenticate, async (req, res) => {
  const posts = await postServices.getAllPosts(
    req.authUser._id,
  );

  res.status(200).json({
    message: "Posts retrieved successfully",
    posts,
  });
});

// Get Single Post
postController.get("/get-single-post", authenticate, async (req, res) => {

  const post = await postServices.getSinglePost(req.body);

  res.status(200).json({
    message: "Post retrieved successfully",
    post,
  });
});

// Update Post
postController.patch(
  "/:postId",
  authenticate,
  multerUpload.array("images", 10),
  async (req, res) => {

const postId = new Types.ObjectId(req.params.postId as string);
console.log({postId});
if (!Types.ObjectId.isValid(postId)) {
  throw new BadRequestException("Invalid Post ID");
}
    const post = await postServices.updatePost(
      req.authUser._id,
       postId,
      {
        content: req.body.content,
      },
      req.files as Express.Multer.File[],
    );

    res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  },
);

// Delete Post
postController.delete("/:postId", authenticate, async (req, res) => {

const postId = new Types.ObjectId(req.params.postId as string);
if ( !Types.ObjectId.isValid(postId)) {
  throw new BadRequestException("Invalid Post ID");
}
  const post = await postServices.deletePost(
    req.authUser._id,
    postId,
  );

  res.status(200).json({
    message: "Post deleted successfully",
    post,
  });
});

export default postController;
