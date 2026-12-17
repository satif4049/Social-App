import mongoose, { Schema, model } from "mongoose";
const postSchema = new Schema({
    content: {
        type: String,
        trim: true,
    },
    images: [
        {
            url: {
                type: String,
                required: true,
            },
            key: {
                type: String,
                required: true,
            },
        },
    ],
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    tags: [
        {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    visibility: {
        type: String,
        enum: ["public", "private"],
        default: "public",
    },
    hiddenBy: [
        {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    ],
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
postSchema.virtual("comments", {
    ref: "Comment",
    localField: "_id",
    foreignField: "postId",
});
export const PostModel = model("Post", postSchema);
console.log("all Models", mongoose.models);
