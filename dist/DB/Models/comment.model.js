import { Schema, model } from "mongoose";
const commentSchema = new Schema({
    content: {
        type: String,
        required: true,
        trim: true,
    },
    image: {
        url: String,
        key: String,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    postId: {
        type: Schema.Types.ObjectId,
        ref: "Post",
        required: true,
    },
}, {
    timestamps: true,
});
export const CommentModel = model("Comment", commentSchema);
