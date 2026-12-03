export var genderEnum;
(function (genderEnum) {
    genderEnum["male"] = "male";
    genderEnum["female"] = "female";
})(genderEnum || (genderEnum = {}));
export var roleEnum;
(function (roleEnum) {
    roleEnum["user"] = "user";
    roleEnum["admin"] = "admin";
})(roleEnum || (roleEnum = {}));
export var providersEnum;
(function (providersEnum) {
    providersEnum["google"] = "google";
    providersEnum["system"] = "system";
})(providersEnum || (providersEnum = {}));
export var tokenTypeEnum;
(function (tokenTypeEnum) {
    tokenTypeEnum["Access_Token"] = "access_token";
    tokenTypeEnum["Refresh_Token"] = "refresh_token";
})(tokenTypeEnum || (tokenTypeEnum = {}));
export const emailOtpEXpiration = 300;
export const allowedExtension = {
    image: ["png", "jpeg"],
    video: ["mp4"],
    application: ["xlxs", "pdf"],
};
export const requestEnum = {
    status: ["pending", "accepted", "rejected"],
};
export var followStatus;
(function (followStatus) {
    followStatus["pending"] = "pending";
    followStatus["accepted"] = "accepted";
})(followStatus || (followStatus = {}));
