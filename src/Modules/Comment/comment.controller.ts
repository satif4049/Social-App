import { Router } from "express";
import commentServices from "./comment.service.js";
import { authorize } from "../../Middlewares/authorization.middleware.js";
import { multerUpload } from "../../Middlewares/multer.middleware.js";
import { roleEnum } from "../../Commen/Types/Enum/all.enums.js";
import { authenticate } from "../../Middlewares/authentication.middleware.js";

import { Types } from "mongoose";



const commentController = Router();


const convertToObjectId = (id: unknown): Types.ObjectId => {
  if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
    throw new Error("Invalid ID");
  }

  return new Types.ObjectId(id);
};

// 1. Create Comment
commentController.post(
  "/:postId",
  multerUpload.single("image"),
  authenticate , 
  async (req, res, next) => {
    try {
      const postId = convertToObjectId(req.params.postId);
      const { content } = req.body;
      const comment = await commentServices.createComment(
        content,
        req.file as Express.Multer.File,
        postId,
        req.authUser._id,
      );

      res.status(201).json({
        message: "Comment created successfully",
        comment,
      });
    } catch (error) {
      next(error);
    }
  },
);

// 2. Get All Comments for a Specific Post
commentController.get(
  "/post/:postId",
  async (req, res, next) => {
    try {
      const postId = convertToObjectId(req.params.postId);

      const comments = await commentServices.getPostComments(postId);

      res.status(200).json({
        message: "Comments fetched successfully",
        comments,
      });
    } catch (error) {
      next(error);
    }
  },
);

// 3. Get Single Comment
commentController.get(
  "/:commentId",
  authorize([roleEnum.admin]),
  async (req, res, next) => {
    try {
      const commentId = convertToObjectId(req.params.commentId);

      const comment = await commentServices.getSingleComment(commentId);

      res.status(200).json({
        message: "Comment fetched successfully",
        comment,
      });
    } catch (error) {
      next(error);
    }
  },
);

// 4. Update Comment (Owner Only - checked in service)
commentController.patch(
  "/:commentId",
  authenticate ,
  multerUpload.single("image"),
  async (req, res, next) => {
    try {
      const commentId = convertToObjectId(req.params.commentId);
        const { content } = req.body;
      const updatedComment = await commentServices.updateComment(
        commentId,
        req.authUser._id,
        content,
        req.file,
      );

      res.status(200).json({
        message: "Comment updated successfully",
        comment: updatedComment,
      });
    } catch (error) {
      next(error);
    }
  },
);

// 5. Delete Comment (Comment Owner or Post Owner - checked in service)
commentController.delete(
  "/:commentId",
  authenticate ,
  async (req, res, next) => {
    try {
      const commentId = convertToObjectId(req.params.commentId);

      const deletedComment = await commentServices.deleteComment(
        commentId,
        req.authUser._id,
      );

      res.status(200).json({
        message: "Comment deleted successfully",
        comment: deletedComment,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default commentController;
