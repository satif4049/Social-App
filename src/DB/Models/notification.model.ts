import mongoose, { Schema } from "mongoose";
import {
  INotification,
  notificationTypeEnum,
} from "../../Commen/Types/interface.type.js"
const notificationSchema = new Schema<INotification>(
  {
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: Object.values(notificationTypeEnum),
      required: true,
    },

    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    is_seen: {
      type: Boolean,
      default: false,
    },

    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  },
);

// Indexes
notificationSchema.index({ recipient_id: 1, created_at: -1 });
notificationSchema.index({ recipient_id: 1, is_seen: 1 });
notificationSchema.index({ target_id: 1 });

const NotificationModel = mongoose.model<INotification>(
  "Notification",
  notificationSchema,
);

export default NotificationModel;
