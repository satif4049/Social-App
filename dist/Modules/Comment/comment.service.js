import FileService from "../../Commen/Services/file.services.js";
import CommentRepository from "../../DB/Repositories/comment.repository.js";
import PostRepository from "../../DB/Repositories/post.repository .js";
class CommentServices {
    fileService = new FileService();
    commentRepo = new CommentRepository();
    postRepo = new PostRepository();
    // Create Comment
    async createComment(content, file, postId, userId) {
        const post = await this.postRepo.findDocumentByID({
            id: postId,
        });
        if (!post) {
            throw new Error("Post not found");
        }
        let image;
        if (file) {
            image = await this.fileService.uploadFile(file, "Comments");
        }
        if (!content?.trim() && !image) {
            throw new Error("Comment must contain text or image");
        }
        const comment = await this.commentRepo.creatDocument({
            content,
            image,
            postId,
            userId,
        });
        return comment;
    }
    // Get Post Comments
    async getPostComments(postId) {
        const post = await this.postRepo.findDocumentByID({
            id: postId,
        });
        if (!post) {
            throw new Error("Post not found");
        }
        const comments = await this.commentRepo
            .findDocument({ postId })
            .populate("userId", "firstName lastName")
            .sort({ createdAt: -1 });
        return comments;
    }
    // Get Single Comment
    async getSingleComment(commentId) {
        const comment = await this.commentRepo.findDocumentByID({
            id: commentId,
        });
        if (!comment) {
            throw new Error("Comment not found");
        }
        return comment;
    }
    // Update Comment
    async updateComment(commentId, userId, content, file) {
        const comment = await this.commentRepo.findOneDocument({
            _id: commentId,
            userId,
        });
        if (!comment) {
            throw new Error("Comment not found or you are not the owner");
        }
        let updateData = {};
        if (content !== undefined) {
            updateData.content = content;
        }
        if (file) {
            const newImage = await this.fileService.uploadFile(file, "Comments");
            updateData.image = newImage;
        }
        if (content === undefined && !file) {
            throw new Error("No data provided for update");
        }
        const updatedComment = await this.commentRepo.findOneAndUpdate({
            filter: {
                _id: commentId,
                userId,
            },
            data: {
                $set: updateData,
            },
            options: {
                new: true,
                runValidators: true,
            },
        });
        if (file && comment.image?.key) {
            await this.fileService.deleteFile(comment.image.key);
        }
        return updatedComment;
    }
    // Delete Comment
    async deleteComment(commentId, userId) {
        const comment = await this.commentRepo.findDocumentByID({
            id: commentId,
        });
        if (!comment) {
            throw new Error("Comment not found");
        }
        const post = await this.postRepo.findDocumentByID({
            id: comment.postId,
        });
        if (!post) {
            throw new Error("Post not found");
        }
        const isCommentOwner = comment.userId.equals(userId);
        const isPostOwner = post.userId.equals(userId);
        if (!isCommentOwner && !isPostOwner) {
            throw new Error("You are not allowed to delete this comment");
        }
        await this.commentRepo.findOneAndDeleteByFilter({
            _id: commentId,
        });
        if (comment.image?.key) {
            await this.fileService.deleteFile(comment.image.key);
        }
        return comment;
    }
}
export default new CommentServices();
