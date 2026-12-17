import firebaseConfig from "../../Configs/firebase.config.js";
import { IMessageNotifation } from "../Types/interface.type.js";

class FireBaseNotifications {
  sendToDevice({ token, data }: IMessageNotifation) {
    return firebaseConfig.messaging().send({ token, data });
  }
  sendToMultipleDevices(
    tokens: string[],
    data: { body: string; title: string },
  ) {
    return firebaseConfig.messaging().sendEachForMulticast({ tokens, data });
  }
  sendMultipleMessagesToDevice(
    token: string,
    data: { body: string; title: string }[],
  ) {
    const message = data.map((d)=> ({token , data:d}))
    return firebaseConfig.messaging().sendEach(message)
  }
}


export default  FireBaseNotifications