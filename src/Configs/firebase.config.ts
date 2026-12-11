import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getMessaging } from "firebase-admin/messaging";
import type { ServiceAccount } from "firebase-admin";

import serviceAccount from "../../serviceAccount.json" with { type: "json" };

const app = initializeApp({
  credential: cert(serviceAccount as unknown as ServiceAccount),
});

const admin = {
  auth: () => getAuth(app),
  messaging: () => getMessaging(app),
};

export default admin;
