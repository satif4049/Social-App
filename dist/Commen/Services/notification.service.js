import firebaseConfig from "../../Configs/firebase.config.js";
class Notifications {
    sendToDevice({ token, data }) {
        return firebaseConfig.messaging().send({ token, data });
    }
    sendToMultipleDevices(tokens, data) {
        return firebaseConfig.messaging().sendEachForMulticast({ tokens, data });
    }
    sendMultipleMessagesToDevice(token, data) {
        const message = data.map((d) => ({ token, data: d }));
        return firebaseConfig.messaging().sendEach(message);
    }
}
export default Notifications;
