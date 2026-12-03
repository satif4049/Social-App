export var genderEnum;
(function (genderEnum) {
    genderEnum[genderEnum["male"] = 0] = "male";
    genderEnum[genderEnum["female"] = 1] = "female";
})(genderEnum || (genderEnum = {}));
;
export var roleEnum;
(function (roleEnum) {
    roleEnum[roleEnum["user"] = 0] = "user";
    roleEnum[roleEnum["admin"] = 1] = "admin";
})(roleEnum || (roleEnum = {}));
;
export var providersEnum;
(function (providersEnum) {
    providersEnum[providersEnum["google"] = 0] = "google";
    providersEnum[providersEnum["system"] = 1] = "system";
})(providersEnum || (providersEnum = {}));
export const emailOtpEXpiration = 300;
export const allowedExtension = {
    image: ["png", "jpeg"],
    video: ["mp4"],
    application: ["xlxs", "pdf"]
};
export const requestEnum = {
    status: ["pending", "accepted", "rejected"],
};
