import mongoose from "mongoose";
import { genderEnum, providersEnum, roleEnum } from "../../Commen/Types/Enum/all.enums.js";
import securityServices from "../../Commen/Services/security.services.js";
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, "Name is required"],
        minLength: [3, "First Name Must Be At Least 3 Characters"],
        maxLength: [10, "First Name Must Be At Most 10 Characters"],
        lowercase: true,
        trim: true,
    },
    lastName: {
        type: String,
        required: [true, "Name is required"],
        minLength: [3, "Last Name Must Be At Least 3 Characters"],
        maxLength: [10, "Last Name Must Be At Most 10 Characters"],
        lowercase: true,
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        index: { name: "idx_email_unique", unique: true },
    },
    password: {
        type: String,
        required: [true, "Password is required"],
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.male,
    },
    role: {
        type: String,
        enum: roleEnum,
        default: roleEnum.user,
    },
    age: {
        type: Number,
        min: [18, "Age Must Be At Last 18"],
        max: [100, "Age Must Be At Most 100"],
    },
    googleSub: {
        type: String,
        unique: true,
        sparse: true,
    },
    isEmailVerivcation: {
        type: Boolean,
        default: false,
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    providers: {
        type: String,
        enum: providersEnum,
        default: providersEnum.system,
    },
    profilePicture: {
        type: String,
    },
    coverPicture: [String],
    phone: {
        type: String,
    },
    fcmToken: String,
}, {
    virtuals: {
        fullName: {
            get() {
                return `${this.firstName}  ___ ${this.lastName}`;
            },
        },
    },
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    timestamps: true,
});
userSchema.pre("save", async function () {
    const isPasswordModify = this.isModified("password");
    const isPhoneModify = this.isModified("phone");
    if (isPasswordModify)
        this.password = await securityServices.hash(this.password);
    if (isPhoneModify)
        this.phone = securityServices.encryption(this.phone);
});
userSchema.post(["find", 'findOne'], function (data) {
    if (Array.isArray(data)) {
        data.forEach((doc) => {
            if (doc.phone)
                doc.phone = securityServices.decryption(doc.phone);
        });
    }
    else {
        if (data.phone)
            data.phone = securityServices.decryption(data.phone);
    }
});
const User = mongoose.model("User", userSchema);
export default User;
