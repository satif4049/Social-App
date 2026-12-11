import { Types } from 'mongoose';
import tokenServices from "../../Commen/Services/token.services.js";
import securityServices from "../../Commen/Services/security.services.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import RedisServices from "../../Commen/Services/redis.services.js";
import { IUser } from "../../Commen/Interface/user.interface.js";
import { ConfilectException, NotFoundException } from "../../Commen/Error/exception.error.js";
import { signUPBody } from '../Auth/Auth.dto.js';
import FileService from '../../Commen/Services/file.services.js';
import FollowRepository from '../../DB/Repositories/follow.repository.js';
import { followStatus } from '../../Commen/Types/Enum/all.enums.js';
import PostRepository from '../../DB/Repositories/post.repository .js';

class PostServices {
  private fileService = new FileService();
  private postRepo = new PostRepository();

  async createPost(
    userId: Types.ObjectId,
    data: { content: string },
    files: Express.Multer.File[],
  ) {
    const images = await this.fileService.uploadFiles(files, "Posts");

    const post = await this.postRepo.creatDocument({
      ...data,
      images,
      userId,
    });

    return post;
  }
  async getAllPosts(userId: Types.ObjectId) {
    const posts = await this.postRepo.findDocument({ userId }).sort({
      createdAt: -1,
    });

    return posts;
  }

  // Get Single Post
  async getSinglePost(postId: Types.ObjectId) {
    const post = await this.postRepo.findDocumentByID({ id: postId });

    if (!post) {
      throw new Error("Post not found");
    }

    return post;
  }

  // Update Post
  async updatePost(
    userId: Types.ObjectId,
    postId: Types.ObjectId,
    data: { content?: string },
    files: Express.Multer.File[],
  ) {
    const post = await this.postRepo.findOneDocument({
      _id: postId,
      userId,
    });

    if (!post) {
      throw new Error("Post not found or you are not the owner");
    }

    if (data.content !== undefined) {
      post.content = data.content;
    }

    // Replace old images with new images
    if (files?.length) {
      const newImages = await this.fileService.uploadFiles(files, "Posts");

      const oldImages = post.images;

      post.images = newImages;

      await post.save();

      // Delete old images from S3
      await Promise.all(
        oldImages.map((image) => this.fileService.deleteFile(image.key)),
      );

      return post;
    }

    await post.save();

    return post;
  }

  // Delete Post
  async deletePost(userId: Types.ObjectId, postId: Types.ObjectId) {
    const post = await this.postRepo.findOneDocument({
      _id: postId,
      userId,
    });

    if (!post) {
      throw new Error("Post not found or you are not the owner");
    }

    // Delete images from S3
    await Promise.all(
      post.images.map((image) => this.fileService.deleteFile(image.key)),
    );

    await this.postRepo.findOneAndDeleteByFilter({ postId });

    return post;
  }
}



export default new PostServices()