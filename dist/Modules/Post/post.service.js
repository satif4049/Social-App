import FileService from '../../Commen/Services/file.services.js';
import PostRepository from '../../DB/Repositories/post.repository .js';
class PostServices {
    fileService = new FileService();
    postRepo = new PostRepository();
    async createPost(userId, data, files) {
        const images = await this.fileService.uploadFiles(files, "Posts");
        const post = await this.postRepo.creatDocument({
            ...data,
            images,
            userId,
        });
        return post;
    }
    async getAllPosts(userId) {
        const posts = await this.postRepo.findDocument({ userId }).sort({
            createdAt: -1,
        });
        return posts;
    }
    // Get Single Post
    async getSinglePost(postId) {
        const post = await this.postRepo.findDocumentByID({ id: postId });
        if (!post) {
            throw new Error("Post not found");
        }
        return post;
    }
    // Update Post
    async updatePost(userId, postId, data, files) {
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
            await Promise.all(oldImages.map((image) => this.fileService.deleteFile(image.key)));
            return post;
        }
        await post.save();
        return post;
    }
    // Delete Post
    async deletePost(userId, postId) {
        const post = await this.postRepo.findOneDocument({
            _id: postId,
            userId,
        });
        if (!post) {
            throw new Error("Post not found or you are not the owner");
        }
        // Delete images from S3
        await Promise.all(post.images.map((image) => this.fileService.deleteFile(image.key)));
        await this.postRepo.findOneAndDeleteByFilter({ postId });
        return post;
    }
}
export default new PostServices();
