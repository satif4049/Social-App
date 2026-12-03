export enum genderEnum {
  male = "male",
  female = "female",
}

export enum roleEnum {
  user = "user",
  admin = "admin",
}

export enum providersEnum {
  google = "google",
  system = "system",
}
export enum tokenTypeEnum {
  Access_Token = "access_token",
  Refresh_Token = "refresh_token",
}

export const emailOtpEXpiration = 300;
export const allowedExtension = {
  image: ["png", "jpeg"],
  video: ["mp4"],
  application: ["xlxs", "pdf"],
};

export const requestEnum = {
  status: ["pending", "accepted", "rejected"],
};

export enum followStatus {
  pending = "pending",
  accepted = "accepted",
}