import mongoose, { Schema } from "mongoose";
const postSchema = new Schema({
    content: {
        type: String,
        required: true,
        trim: true,
    },
    images: {
        type: [String],
        default: [],
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true });
export const PostModel = mongoose.model("Post", postSchema);
console.log("all Models", mongoose.models);
