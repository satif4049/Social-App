import mongoose, { Schema, Types } from "mongoose";
import { IFollow } from "../../Commen/Types/interface.type.js";
import { followStatus } from "../../Commen/Types/Enum/all.enums.js";

const followSchema = new Schema<IFollow>(
  {
    follower: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    following: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(followStatus),
      default: followStatus.accepted,
    },
  },
  { timestamps: true },
);

// Prevent duplicate follow relationships
followSchema.index({ follower: 1, following: 1 }, { unique: true });

export  const FollowModel = mongoose.model<IFollow>("Follow", followSchema);
