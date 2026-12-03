import mongoose, { Schema } from "mongoose";
import { followStatus } from "../../Commen/Types/Enum/all.enums.js";
const followSchema = new Schema({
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
}, { timestamps: true });
// Prevent duplicate follow relationships
followSchema.index({ follower: 1, following: 1 }, { unique: true });
export const FollowModel = mongoose.model("Follow", followSchema);
