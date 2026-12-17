
import { INotification } from "../../Commen/Types/interface.type.js";
import NotificationModel from "../Models/notification.model.js";
import BaseRepository from "./base.repositor.js";


export default class NotificationRepository extends BaseRepository<INotification>{
      constructor(){
        super(NotificationModel)
      }
}