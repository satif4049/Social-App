import { Types } from "mongoose";

import NotificationRepository from "../../DB/Repositories/notification.repository.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import FireBaseNotifications from "../../Commen/Services/notification.js";
import { notificationTypeEnum } from "../../Commen/Types/interface.type.js";

class NotificationServices {
  private notificationRepo = new NotificationRepository();
  private userRepo = new UserRepository();
  private firebaseNotification = new FireBaseNotifications();

  // Create Notification
  async createNotification(data: {
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: notificationTypeEnum;
    target_id: Types.ObjectId;
  }) {
    const { recipient_id, sender_id, type, target_id } = data;

    if (recipient_id.equals(sender_id)) {
      return null;
    }

    const notification = await this.notificationRepo.creatDocument({
      recipient_id,
      sender_id,
      type,
      target_id,
    });

    const recipient = await this.userRepo.findDocumentByID({
      id: recipient_id,
    });

    if (recipient?.fcmToken) {
      try {
        await this.firebaseNotification.sendToDevice({
          token: recipient.fcmToken,
          data: {
            title: "New Notification",
            body:
              type === notificationTypeEnum.COMMENT
                ? "Someone commented on your post"
                : "Someone replied to your comment",
            notificationId: notification._id.toString(),
            targetId: target_id.toString(),
            type,
          },
        });
      } catch (error) {
        console.error("Firebase notification failed:", error);
      }
    }

    return notification;
  }

  // Get Notifications
  async getNotifications(recipient_id: Types.ObjectId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    return this.notificationRepo.find({
      filter: { recipient_id },
      options: {
        sort: { created_at: -1 },
        skip,
        limit,
        populate: {
          path: "sender_id",
          select: "firstName lastName",
        },
      },
    });
  }

  // Get Unseen Count
  async getUnseenCount(recipient_id: Types.ObjectId) {
    return this.notificationRepo.countDocument({
      filter: {
        recipient_id,
        is_seen: false,
      },
    });
  }

  // Mark Single Notification As Seen
  async markAsSeen(notificationId: string, recipient_id: Types.ObjectId) {
    if (!Types.ObjectId.isValid(notificationId)) {
      throw new Error("Invalid notification ID");
    }

    const notification = await this.notificationRepo.findOneAndUpdate({
      filter: {
        _id: new Types.ObjectId(notificationId),
        recipient_id,
      },
      data: {
        $set: { is_seen: true },
      },
      options: { new: true },
    });

    if (!notification) {
      throw new Error("Notification not found");
    }

    return notification;
  }

  // Mark All Notifications As Seen
  async markAllAsSeen(recipient_id: Types.ObjectId) {
    return this.notificationRepo.updateMany(
      {
        recipient_id,
        is_seen: false,
      },
      {
        $set: { is_seen: true },
      },
    );
  }

  // Delete Notification
  async deleteNotification(
    notificationId: string,
    recipient_id: Types.ObjectId,
  ) {
    if (!Types.ObjectId.isValid(notificationId)) {
      throw new Error("Invalid notification ID");
    }

    const notification = await this.notificationRepo.findOneAndDeleteByFilter({
      _id: new Types.ObjectId(notificationId),
      recipient_id,
    });

    if (!notification) {
      throw new Error("Notification not found");
    }

    return notification;
  }

  // Delete Notifications By Target
  async deleteByTargetId(target_id: Types.ObjectId) {
    return this.notificationRepo.deleteDEcument({
      target_id,
    });
  }
}

export default NotificationServices;
