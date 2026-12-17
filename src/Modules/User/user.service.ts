import { Types } from "mongoose";
import tokenServices from "../../Commen/Services/token.services.js";
import securityServices from "../../Commen/Services/security.services.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import RedisServices from "../../Commen/Services/redis.services.js";
import { IUser } from "../../Commen/Interface/user.interface.js";
import {
  ConfilectException,
  NotFoundException,
} from "../../Commen/Error/exception.error.js";
import { signUPBody } from "../Auth/Auth.dto.js";
import FileService from "../../Commen/Services/file.services.js";
import FollowRepository from "../../DB/Repositories/follow.repository.js";
import { followStatus } from "../../Commen/Types/Enum/all.enums.js";
import Notifications from "../../Commen/Services/notification.js";

class UserServices {
  private userRepo = new UserRepository();
  private fileService = new FileService();
  private followRepo = new FollowRepository();
  private notificationService = new Notifications();
  getUserProfileById = async (user: Partial<IUser>) => {
    if (!user) {
      throw new NotFoundException("User Not Found");
    }

    const userProfile = {
      ...user,
      phone: user.phone ? securityServices.decryption(user.phone) : user.phone,
    };

    return userProfile;
  };

  getUsersProfile = async () => {
    // User.find().select("firstName lastName gender age");
    return await this.userRepo.findDocument();
  };

  updateUserProfileById = async (
    userId: Types.ObjectId,
    body: signUPBody["body"],
  ) => {
    const { firstName, lastName, password, gender, age, phone, email } = body;
    const user = await this.userRepo.findDocumentByID({ id: userId });
    if (!user) throw new NotFoundException("User Id Not Found");
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    const passwordHashing = await securityServices.hash(password);
    if (password) {
      user.password = passwordHashing;
    }
    if (gender) user.gender = gender;
    if (age) user.age = age;
    if (phone) user.phone = phone;
    if (email) {
      const isExist = await this.userRepo.findOneDocument({ email });
      if (isExist) throw new ConfilectException("Email Elready Exist");
      user.email = email;
    }

    return user.save();
  };

  deleteProfileById = async (userId: Types.ObjectId) => {
    const user = await this.userRepo.findDocumentByID({ id: userId });
    if (!user) throw new NotFoundException("User Id Not Found");

    return user.deleteOne();
  };

  uploadFileService(file: Express.Multer.File) {
    return this.fileService.uploadFile(file, "Uplod-Test");
  }
  //   deleteFileService() {
  //     return this.fileService.deleteFile(
  //       "Uplod-Test/5e014074976f66a42ac7a3fd3f2ad4981796224475904 ___ —Pngtree—fresh apple fruit red_13344485.png",
  //     );
  //   }

  async uploudProfilePicture(file: Express.Multer.File, user: IUser) {
    const { url, key } = await this.fileService.uploadFile(file, "Profiles");

    await this.userRepo.findOneAndUpdate({
      filter: user._id,
      data: { profilePicture: key },
      options: { new: true },
    });

    return { url, key };
  }
  saveFcmToken(fcmToken: string, id: Types.ObjectId) {
    return this.userRepo.updateDocumentById(
      id,
      { fcmToken: fcmToken },
      { new: true },
    );
  }
  sendNotification(fcmToken: string, title: string, body: string) {
    return this.notificationService.sendToDevice({
      token: fcmToken,
      data: { title, body },
    });
  }

  // ######################################
  followUser = async (
    followerId: Types.ObjectId,
    followingId: Types.ObjectId,
  ) => {
    if (followerId.equals(followingId)) {
      throw new Error("You cannot follow yourself");
    }

    const targetUser = await this.userRepo.findDocumentByID({
      id: followingId,
    });

    if (!targetUser) {
      throw new Error("User not found");
    }

    const existingFollow = await this.followRepo.findOneDocument({
      follower: followerId,
      following: followingId,
    });

    if (existingFollow) {
      throw new Error("Follow request already exists");
    }

    try {
      const follow = await this.followRepo.creatDocument({
        follower: followerId,
        following: followingId,
        status: targetUser.isPrivate
          ? followStatus.pending
          : followStatus.accepted,
      });

      return {
        message: targetUser.isPrivate
          ? "Follow request sent successfully"
          : "Followed successfully",
        follow,
      };
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new Error("Follow request already exists");
      }
      throw error;
    }
  };

  unfollowUser = async (
    followerId: Types.ObjectId,
    followingId: Types.ObjectId,
  ) => {
    const result = await this.followRepo.findOneAndDeleteByFilter({
      follower: followerId,
      following: followingId,
    });

    if (!result) {
      throw new Error("Follow relationship not found");
    }

    return { message: "Unfollowed successfully" };
  };

  //   // 3. Get Incoming Follow Requests
  //   getFollowRequests = async (userId: Types.ObjectId) => {
  //     return FollowModel.find({
  //       following: userId,
  //       status: FollowStatus.pending,
  //     }).populate("follower", "firstName lastName profilePicture");
  //   };

  //   // 4. Accept Follow Request
  //   acceptFollowRequest = async (
  //     userId: Types.ObjectId,
  //     followerId: Types.ObjectId,
  //   ) => {
  //     const request = await FollowModel.findOneAndUpdate(
  //       {
  //         follower: followerId,
  //         following: userId,
  //         status: FollowStatus.pending,
  //       },
  //       {
  //         status: FollowStatus.accepted,
  //       },
  //       { new: true },
  //     );

  //     if (!request) {
  //       throw new Error("Follow request not found");
  //     }

  //     return {
  //       message: "Follow request accepted",
  //       request,
  //     };
  //   };

  //   // 5. Reject Follow Request
  //   rejectFollowRequest = async (
  //     userId: Types.ObjectId,
  //     followerId: Types.ObjectId,
  //   ) => {
  //     const request = await FollowModel.findOneAndDelete({
  //       follower: followerId,
  //       following: userId,
  //       status: FollowStatus.pending,
  //     });

  //     if (!request) {
  //       throw new Error("Follow request not found");
  //     }

  //     return { message: "Follow request rejected" };
  //   };

  // 6. Search Users
  searchUsers = async (currentUserId: Types.ObjectId, search: string) => {
    const searchValue = search?.trim();

    if (!searchValue) {
      return [];
    }

    // Escape special regex characters
    const escapedSearch = searchValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    return this.userRepo
      .findDocument({
        _id: { $ne: currentUserId },
        $or: [
          {
            firstName: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
          {
            lastName: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
        ],
      })
      .select("firstName lastName profilePicture isPrivate")
      .limit(10);
  };

  //   // 7. Get User Suggestions
  //   getUserSuggestions = async (currentUserId: Types.ObjectId) => {
  //     // Get all users that I already followed or requested
  //     const myRelationships = await FollowModel.find({
  //       follower: currentUserId,
  //     }).select("following");

  //     const excludedIds = [
  //       currentUserId,
  //       ...myRelationships.map((item) => item.following),
  //     ];

  //     // Get users I follow with accepted status
  //     const myFollowing = await FollowModel.find({
  //       follower: currentUserId,
  //       status: FollowStatus.accepted,
  //     }).select("following");

  //     const followingIds = myFollowing.map((item) => item.following);

  //     if (!followingIds.length) {
  //       return [];
  //     }

  //     // Find users followed by people I follow
  //     const suggestions = await FollowModel.distinct("following", {
  //       follower: { $in: followingIds },
  //       status: FollowStatus.accepted,
  //       following: { $nin: excludedIds },
  //     });

  //     return UserModel.find({
  //       _id: { $in: suggestions },
  //     })
  //       .select("firstName lastName profilePicture isPrivate")
  //       .limit(10);
  //   };

  // 8. Update Account Privacy
  updatePrivacy = async (userId: Types.ObjectId, isPrivate: boolean) => {
    const user = await this.userRepo.findDocumentByID({ id: userId });

    if (!user) {
      throw new Error("User not found");
    }

    user.isPrivate = isPrivate;
    await user.save();

    // When account becomes public, accept existing pending requests
    if (!isPrivate) {
      await this.followRepo.updateMany(
        {
          following: userId,
          status: followStatus.pending,
        },
        {
          status: followStatus.accepted,
        },
      );
    }

    return {
      message: "Privacy settings updated successfully",
      isPrivate: user.isPrivate,
    };
  };

  //   // 9. Check if current user can view a private account
  //   canViewPrivateProfile = async (
  //     currentUserId: Types.ObjectId,
  //     targetUserId: Types.ObjectId,
  //   ) => {
  //     if (currentUserId.equals(targetUserId)) {
  //       return true;
  //     }

  //     const targetUser =
  //       await UserModel.findById(targetUserId).select("isPrivate");

  //     if (!targetUser) {
  //       throw new Error("User not found");
  //     }

  //     if (!targetUser.isPrivate) {
  //       return true;
  //     }

  //     const acceptedFollow = await FollowModel.exists({
  //       follower: currentUserId,
  //       following: targetUserId,
  //       status: FollowStatus.accepted,
  //     });

  //     return Boolean(acceptedFollow);
  //   };
}

export default new UserServices();
