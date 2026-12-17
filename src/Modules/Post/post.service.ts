// import { Types } from 'mongoose';
// import tokenServices from "../../Commen/Services/token.services.js";
// import securityServices from "../../Commen/Services/security.services.js";
// import UserRepository from "../../DB/Repositories/user.repository.js";
// import RedisServices from "../../Commen/Services/redis.services.js";
// import { IUser } from "../../Commen/Interface/user.interface.js";
// import { ConfilectException, NotFoundException } from "../../Commen/Error/exception.error.js";
// import { signUPBody } from '../Auth/Auth.dto.js';
// import FileService from '../../Commen/Services/file.services.js';
// import FollowRepository from '../../DB/Repositories/follow.repository.js';
// import { followStatus } from '../../Commen/Types/Enum/all.enums.js';
// import PostRepository from '../../DB/Repositories/post.repository .js';

// class PostServices {
//   private fileService = new FileService();
//   private postRepo = new PostRepository();

//   async createPost(
//     userId: Types.ObjectId,
//     data: { content: string },
//     files: Express.Multer.File[],
//   ) {
//     const images = await this.fileService.uploadFiles(files, "Posts");

//     const post = await this.postRepo.creatDocument({
//       ...data,
//       images,
//       userId,
//     });

//     return post;
//   }
//   async getAllPosts(userId: Types.ObjectId) {
//     const posts = await this.postRepo.findDocument({ userId }).sort({
//       createdAt: -1,
//     });

//     return posts;
//   }

//   // Get Single Post
//   async getSinglePost(postId: Types.ObjectId) {
//     const post = await this.postRepo.findDocumentByID({ id: postId });

//     if (!post) {
//       throw new Error("Post not found");
//     }

//     return post;
//   }

//   // Update Post
//   async updatePost(
//     userId: Types.ObjectId,
//     postId: Types.ObjectId,
//     data: { content?: string },
//     files: Express.Multer.File[],
//   ) {
//     const post = await this.postRepo.findOneDocument({
//       _id: postId,
//       userId,
//     });

//     if (!post) {
//       throw new Error("Post not found or you are not the owner");
//     }

//     if (data.content !== undefined) {
//       post.content = data.content;
//     }

//     // Replace old images with new images
//     if (files?.length) {
//       const newImages = await this.fileService.uploadFiles(files, "Posts");

//       const oldImages = post.images;

//       post.images = newImages;

//       await post.save();

//       // Delete old images from S3
//       await Promise.all(
//         oldImages.map((image) => this.fileService.deleteFile(image.key)),
//       );

//       return post;
//     }

//     await post.save();

//     return post;
//   }

//   // Delete Post
//   async deletePost(userId: Types.ObjectId, postId: Types.ObjectId) {
//     const post = await this.postRepo.findOneDocument({
//       _id: postId,
//       userId,
//     });

//     if (!post) {
//       throw new Error("Post not found or you are not the owner");
//     }

//     // Delete images from S3
//     await Promise.all(
//       post.images.map((image) => this.fileService.deleteFile(image.key)),
//     );

//     await this.postRepo.findOneAndDeleteByFilter({ postId });

//     return post;
//   }
// }

// export default new PostServices()

import { Types } from "mongoose";

import { IUser } from "../../Commen/Interface/user.interface.js";
import FileService from "../../Commen/Services/file.services.js";

import CommentRepository from "../../DB/Repositories/comment.repository.js";
import PostRepository from "../../DB/Repositories/post.repository .js";
import Notifications from "../../Commen/Services/notification.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import { IPost } from "../../Commen/Types/interface.type.js";

class PostServices {
  private fileService = new FileService();
  private postRepo = new PostRepository();
  private commentRepo = new CommentRepository();
  private notificationService = new Notifications();
  private userRepo = new UserRepository();
  // 1. Add Post
  async addPost(
    body: Partial<IPost>,
    files: Express.Multer.File[],
    user: IUser,
  ) {
    const { content, tags } = body;

    const images = files?.length
      ? await this.fileService.uploadFiles(files, `Posts/${user._id}`)
      : [];

    const tag =
      tags?.map((id) => {
        if (!Types.ObjectId.isValid(id)) {
          throw new Error("Invalid tagged user ID");
        }
        return new Types.ObjectId(id);
      }) ?? [];

    const uniqueTags = [...new Set(tag.map((id) => id.toString()))]
      .filter((id) => id !== user._id.toString())
      .map((id) => new Types.ObjectId(id));

    const post = await this.postRepo.creatDocument({
      content,
      images,
      tags: uniqueTags,
      userId: user._id,
      hiddenBy: [],
    });

    // Send notification to tagged users
    if (uniqueTags.length) {
      const taggedUsers = await this.userRepo.findDocument({
        _id: { $in: uniqueTags },
      });

      const tokens = taggedUsers
        .map((taggedUser) => taggedUser.fcmToken)
        .filter((token): token is string => Boolean(token));

      if (tokens.length) {
        await this.notificationService.sendToMultipleDevices(tokens, {
          title: "You were tagged in a post",
          body: `${user.firstName} ${user.lastName} tagged you in a post`,
        });
      }
    }

    return post;
  }

  // Shared query: post + owner + comments
  private populatePost(query: any) {
    return query.populate("userId", "firstName lastName email").populate({
      path: "comments",
      populate: {
        path: "userId",
        select: "firstName lastName",
      },
    });
  }

  // 2. Edit Post - Owner Only
  async editPost(
    postId: Types.ObjectId,
    userId: Types.ObjectId,
    data: {
      content?: string;
      tags?: string[];
    },
    files?: Express.Multer.File[],
  ) {
    const post = await this.postRepo.findOneDocument({
      _id: postId,
      userId,
    });

    if (!post) {
      throw new Error("Post not found or you are not the owner");
    }

    const updateData: {
      content?: string;
      tags?: Types.ObjectId[];
      images?: { url: string; key: string }[];
    } = {};

    if (data.content !== undefined) {
      updateData.content = data.content;
    }

    if (data.tags !== undefined) {
      updateData.tags = data.tags.map((id) => {
        if (!Types.ObjectId.isValid(id)) {
          throw new Error("Invalid tagged user ID");
        }
        return new Types.ObjectId(id);
      });
    }

    if (files?.length) {
      const newImages = await this.fileService.uploadFiles(
        files,
        `Posts/${userId}`,
      );
      updateData.images = [...post.images, ...newImages];
    }

    if (!Object.keys(updateData).length) {
      throw new Error("No data provided for update");
    }

    return this.postRepo.findOneAndUpdate({
      filter: { _id: postId, userId },
      data: { $set: updateData },
      options: { new: true, runValidators: true },
    });
  }

  // 3. Get All Posts - Home Page
  async getAllPosts(userId: Types.ObjectId) {
    const posts = await this.postRepo.findDocument({
      hiddenBy: { $ne: userId },
    });

    return this.populatePost(posts).sort({ createdAt: -1 });
  }

  // 4. Get Posts for Any User Profile
  async getUserPosts(profileUserId: Types.ObjectId) {
    const posts = await this.postRepo.findDocument({
      userId: profileUserId,
    });

    return this.populatePost(posts).sort({ createdAt: -1 });
  }

  // 5. Get My Posts
  async getMyPosts(userId: Types.ObjectId) {
    const posts = await this.postRepo.findDocument({
      userId,
    });

    return this.populatePost(posts).sort({ createdAt: -1 });
  }

  // 6. Hide Post - Optional
  async hidePost(postId: Types.ObjectId, userId: Types.ObjectId) {
    const post = await this.postRepo.findDocumentByID({
      id: postId,
    });

    if (!post) {
      throw new Error("Post not found");
    }

    return this.postRepo.findOneAndUpdate({
      filter: { _id: postId },
      data: {
        $addToSet: { hiddenBy: userId },
      },
      options: { new: true },
    });
  }

  // 7. Report Post - Optional
  async reportPost(
    postId: Types.ObjectId,
    userId: Types.ObjectId,
    reason: string,
  ) {
    const allowedReasons = [
      "Spam",
      "Harassment",
      "Hate Speech",
      "Violence",
      "False Information",
      "Other",
    ];

    if (!allowedReasons.includes(reason)) {
      throw new Error("Invalid report reason");
    }

    const post = await this.postRepo.findDocumentByID({
      id: postId,
    });

    if (!post) {
      throw new Error("Post not found");
    }

    // Report storage should be handled by a separate ReportRepository.
    // This method is completed in the optional Report module.
    throw new Error("Create ReportRepository to save this report");
  }

  // Delete Post - Owner Only
  async deletePost(postId: Types.ObjectId, userId: Types.ObjectId) {
    const post = await this.postRepo.findOneDocument({
      _id: postId,
      userId,
    });

    if (!post) {
      throw new Error("Post not found or you are not the owner");
    }

    await this.postRepo.findOneAndDeleteByFilter({
      _id: postId,
      userId,
    });

    if (post.images?.length) {
      await Promise.all(
        post.images.map((image) => this.fileService.deleteFile(image.key)),
      );
    }

    return post;
  }
}

export default new PostServices();
