import { Types } from "mongoose";
import { IUser } from "../../Commen/Interface/user.interface.js";
import FileService from "../../Commen/Services/file.services.js";

import CommentRepository from "../../DB/Repositories/comment.repository.js";
import PostRepository from "../../DB/Repositories/post.repository .js";
import Notifications from "../../Commen/Services/notification.js";
import NotificationServices from "../Notification/notification.service.js";
import { notificationTypeEnum } from "../../Commen/Types/interface.type.js";
class CommentServices {
  private fileService = new FileService();
  private commentRepo = new CommentRepository();
  private postRepo = new PostRepository();
  private notificationServices = new NotificationServices();

  // Create Comment
  // async createComment(
  //   content: string,
  //   file: Express.Multer.File,
  //   postId: Types.ObjectId,
  //   userId: Types.ObjectId,
  // ) {
  //   const post = await this.postRepo.findDocumentByID({
  //     id: postId,
  //   });

  //   if (!post) {
  //     throw new Error("Post not found");
  //   }

  //   let image;

  //   if (file) {
  //     image = await this.fileService.uploadFile(file, "Comments");
  //   }

  //   if (!content?.trim() && !image) {
  //     throw new Error("Comment must contain text or image");
  //   }

  //   const comment = await this.commentRepo.creatDocument({
  //     content,
  //     image,
  //     postId,
  //     userId,
  //   });

  //   return comment;
  // }

  // // Get Post Comments
  // async getPostComments(postId: Types.ObjectId) {
  //   const post = await this.postRepo.findDocumentByID({
  //     id: postId,
  //   });

  //   if (!post) {
  //     throw new Error("Post not found");
  //   }

  //   const comments = await this.commentRepo
  //     .findDocument({ postId })
  //     .populate("userId", "firstName lastName")
  //     .sort({ createdAt: -1 });

  //   return comments;
  // }

  // // Get Single Comment
  // async getSingleComment(commentId: Types.ObjectId) {
  //   const comment = await this.commentRepo.findDocumentByID({
  //     id: commentId,
  //   });

  //   if (!comment) {
  //     throw new Error("Comment not found");
  //   }

  //   return comment;
  // }

  // // Update Comment
  // async updateComment(
  //   commentId: Types.ObjectId,
  //   userId: Types.ObjectId,
  //   content: string,
  //   file?: Express.Multer.File,
  // ) {
  //   const comment = await this.commentRepo.findOneDocument({
  //     _id: commentId,
  //     userId,
  //   });

  //   if (!comment) {
  //     throw new Error("Comment not found or you are not the owner");
  //   }

  //   let updateData: {
  //     content?: string;
  //     image?: { url: string; key: string };
  //   } = {};

  //   if (content !== undefined) {
  //     updateData.content = content;
  //   }

  //   if (file) {
  //     const newImage = await this.fileService.uploadFile(file, "Comments");

  //     updateData.image = newImage;
  //   }

  //   if (content === undefined && !file) {
  //     throw new Error("No data provided for update");
  //   }

  //   const updatedComment = await this.commentRepo.findOneAndUpdate({
  //     filter: {
  //       _id: commentId,
  //       userId,
  //     },
  //     data: {
  //       $set: updateData,
  //     },
  //     options: {
  //       new: true,
  //       runValidators: true,
  //     },
  //   });

  //   if (file && comment.image?.key) {
  //     await this.fileService.deleteFile(comment.image.key);
  //   }

  //   return updatedComment;
  // }

  // // Delete Comment
  // async deleteComment(commentId: Types.ObjectId, userId: Types.ObjectId) {
  //   const comment = await this.commentRepo.findDocumentByID({
  //     id: commentId,
  //   });

  //   if (!comment) {
  //     throw new Error("Comment not found");
  //   }

  //   const post = await this.postRepo.findDocumentByID({
  //     id: comment.postId,
  //   });

  //   if (!post) {
  //     throw new Error("Post not found");
  //   }

  //   const isCommentOwner = comment.userId.equals(userId);
  //   const isPostOwner = post.userId.equals(userId);

  //   if (!isCommentOwner && !isPostOwner) {
  //     throw new Error("You are not allowed to delete this comment");
  //   }

  //   await this.commentRepo.findOneAndDeleteByFilter({
  //     _id: commentId,
  //   });

  //   if (comment.image?.key) {
  //     await this.fileService.deleteFile(comment.image.key);
  //   }

  //   return comment;
  // }

  async createReply(
    commentId: Types.ObjectId,
    userId: Types.ObjectId,
    content: string,
  ) {
    const parentComment = await this.commentRepo.findDocumentByID({
      id: commentId,
    });

    if (!parentComment) {
      throw new Error("Comment not found");
    }

    const reply = await this.commentRepo.creatDocument({
      content,
      userId,
      postId: parentComment.postId,
      parentId: commentId,
    });

    // Notify comment owner
    await this.notificationServices.createNotification({
      recipient_id: parentComment.userId,
      sender_id: userId,
      type: notificationTypeEnum.REPLY,
      target_id: reply._id,
    });

    return reply;
  }

  // Update Comment or Reply
  async updateComment(
    commentId: Types.ObjectId,
    userId: Types.ObjectId,
    content: string,
  ) {
    const comment = await this.commentRepo.findOneAndUpdate({
      filter: {
        _id: commentId,
        userId,
      },
      data: {
        $set: { content },
      },
      options: { new: true },
    });

    if (!comment) {
      throw new Error("Comment not found or you are not the owner");
    }

    return comment;
  }

  // Delete Comment or Reply
  async deleteComment(commentId: Types.ObjectId, userId: Types.ObjectId) {
    const comment = await this.commentRepo.findDocumentByID({
      id: commentId,
    });

    if (!comment) {
      throw new Error("Comment not found");
    }

    const post = await this.postRepo.findDocumentByID({
      id: comment.postId,
    });

    const isCommentOwner = comment.userId.equals(userId);
    const isPostOwner = post?.userId.equals(userId) ?? false;

    if (!isCommentOwner && !isPostOwner) {
      throw new Error("You are not allowed to delete this comment");
    }

    // Delete notifications for replies
    const replies = await this.commentRepo.find({
      filter: { parentId: commentId },
    });

    for (const reply of replies) {
      await this.notificationServices.deleteByTargetId(reply._id);
    }

    // Delete all replies
    await this.commentRepo.deleteDEcument({
      parentId: commentId,
    });

    // Delete notification for main comment
    await this.notificationServices.deleteByTargetId(commentId);

    // Delete main comment
    return this.commentRepo.findOneAndDeleteByFilter({
      _id: commentId,
    });
  }
}

export default new CommentServices();
