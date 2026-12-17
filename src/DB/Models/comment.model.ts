import { Schema, model, Types } from "mongoose";
import { IComment } from "../../Commen/Types/interface.type.js";


const commentSchema = new Schema<IComment>(
  {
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
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const CommentModel = model<IComment>("Comment", commentSchema);
