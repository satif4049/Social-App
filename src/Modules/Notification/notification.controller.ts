import { Router, Request, Response } from "express";
import { Types } from "mongoose";

import NotificationServices from "./notification.service.js";
import { authenticate } from "../../Middlewares/authentication.middleware.js";
import { authorize } from "../../Middlewares/authorization.middleware.js";
import { roleEnum } from "../../Commen/Types/interface.type.js";
import { responseFormatter } from "../../Middlewares/response-handler-middleware.js";

const notificationController = Router();
const notificationServices = new NotificationServices();

// Get User Notifications
notificationController.get(
  "/",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const recipient_id = new Types.ObjectId(req.authUser!._id.toString());

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    const notifications = await notificationServices.getNotifications(
      recipient_id,
      page,
      limit,
    );

    return {
      message: "Get Notifications Successfully",
      data: notifications,
      status: 200,
    };
  }),
);

// Get Unseen Notifications Count
notificationController.get(
  "/unseen-count",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const recipient_id = new Types.ObjectId(req.authUser!._id.toString());

    const count = await notificationServices.getUnseenCount(recipient_id);

    return {
      message: "Get Unseen Notifications Count Successfully",
      data: count,
      status: 200,
    };
  }),
);

// Mark All Notifications As Seen
notificationController.patch(
  "/seen-all",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const recipient_id = new Types.ObjectId(req.authUser!._id.toString());

    const result = await notificationServices.markAllAsSeen(recipient_id);

    return {
      message: "All Notifications Marked As Seen Successfully",
      data: result,
      status: 200,
    };
  }),
);

// Mark Single Notification As Seen
notificationController.patch(
  "/:notificationId/seen",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const recipient_id = new Types.ObjectId(req.authUser!._id.toString());

    const notification = await notificationServices.markAsSeen(
      req.params.notificationId as string,
      recipient_id,
    );

    return {
      message: "Notification Marked As Seen Successfully",
      data: notification,
      status: 200,
    };
  }),
);

// Delete Notification
notificationController.delete(
  "/:notificationId",
  authenticate,
  authorize([roleEnum.user]),
  responseFormatter(async (req: Request, res: Response) => {
    const recipient_id = new Types.ObjectId(req.authUser!._id.toString());

    const notification = await notificationServices.deleteNotification(
      req.params.notificationId as string,
      recipient_id,
    );

    return {
      message: "Notification Deleted Successfully",
      data: notification,
      status: 200,
    };
  }),
);

export default notificationController;
