import mongoose, { Schema, Types } from "mongoose";
import {  IPost } from "../../Commen/Types/interface.type.js";



const postSchema = new Schema<IPost>(
  {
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
  },
  { timestamps: true },
);


export  const PostModel = mongoose.model<IPost>("Post", postSchema);
console.log("all Models", mongoose.models);