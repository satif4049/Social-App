import { Router } from "express";
import  userServices  from "./user.service.js"
import { authorize } from "../../Middlewares/authorization.middleware.js";
import { multerUpload } from "../../Middlewares/multer.middleware.js";
import { roleEnum } from "../../Commen/Types/Enum/all.enums.js";
import { authenticate } from "../../Middlewares/authentication.middleware.js";
import { BadRequestException } from "../../Commen/Error/exception.error.js";
import { responseFormatter } from "../../Middlewares/response-handler-middleware.js";



const userController = Router();
// user
userController.get(
  "/profile",
  authenticate,
  authorize([roleEnum.user]),
  async (req, res) => {
   
    const userProfile = await userServices.getUserProfileById(req.authUser)
    res.json({ Message: "Get User Profile Successfuly ", User: userProfile });
  },
);
// admin
userController.get(
  "/users",
  authenticate,
  authorize([roleEnum.admin]),
  responseFormatter(async (req:Request, res:Response) => {
    const usersProfile = await userServices.getUsersProfile();
    return { message:"Get User Profile Successfuly " , data: usersProfile , status:200}
   
  }),
);

userController.patch("/updateprofile", authenticate, async (req, res) => {
  console.log(req.authUser);
  
  const userProfile = await userServices.updateUserProfileById(
    req.authUser._id,
    req.body,
  );
  res.json({ Message: "Update User Profile Successfuly ", User: userProfile });
});

userController.delete("/deleteprofile", authenticate, async (req, res) => {

  const userProfile = await userServices.deleteProfileById(req.authUser._id);
  res.json({ Message: "Delete User Profile Successfuly ", User: userProfile });
});

userController.post("/upload-file", multerUpload.single("file"),  async (req, res) => {
    if(!req.file) throw new BadRequestException("file is miss , please upload file")
  const file = await userServices.uploadFileService(req.file as Express.Multer.File);
console.log({file});

  res.status(201).json({ Message: "File Upload Successfuly ", data:file });
});

// userController.post(
//   "/upload-file",
//   multerUpload.single("file"),
//   async (req, res) => {
//     if (!req.file)
//       throw new BadRequestException("file is miss , please upload file");
//     const file = await userServices.deleteFileService();
//     console.log({ file });

//     res.status(201).json({ Message: "File Upload Successfuly ", data: file });
//   },
// );



userController.post("/follow", authenticate, async (req, res) => {
    const {followingId} = req.body
  const userProfile = await userServices.followUser(req.authUser._id ,followingId);
  res.json({ Message: "follow done Successfuly ", User: userProfile });
});


userController.post("/unfollow", authenticate, async (req, res) => {
  const { followingId } = req.body;
  const userProfile = await userServices.unfollowUser(
    req.authUser._id,
    followingId,
  );
  res.json({ Message: "follow done Successfuly ", User: userProfile });
});

userController.get("/search", authenticate, async (req, res) => {
  const { search } = req.query;

  const users = await userServices.searchUsers(
    req.authUser._id,
    String(search || ""),
  );

  res.json({
    Message: "Users Retrieved Successfully",
    Users: users,
  });
});



userController.patch("/privacy", authenticate, async (req, res) => {
  const { isPrivate } = req.body;

  const result = await userServices.updatePrivacy(req.authUser._id, isPrivate);

  res.json({
    Message: "Privacy Updated Successfully",
    User: result,
  });
});

userController.patch(
  "/profile-picture",
  authenticate,
  multerUpload.single("file"),
  async (req, res) => {
   
    const file = req.file;
    if (!file) {
      throw new BadRequestException( "Please uploud a profile picture",);
    }
    const resulte = await userServices.uploudProfilePicture(file as Express.Multer.File, req.authUser);
    res.json({
      Message: "Profile picture uplouded Successfuly ",
      data: resulte,
    });
  },
);


userController.post(
  "/save-token",
  authenticate,
  async (req, res) => {
  const {fcmToken} = req.body

    const resulte = await userServices.saveFcmToken(
      fcmToken,
     req.authUser._id
    );
    res.json({
      Message: "FCM Token Save Successfuly ",
      data: resulte,
    });
  },
);

userController.post("/send-notification", authenticate, async (req, res) => {
  const { fcmToken } = req.authUser
  console.log({fcmToken});
  
 const {title , body} = req.body
  const resulte = await userServices.sendNotification(fcmToken as string, title , body );
  res.json({
    Message: "Notification Send Successfuly ",
    data: resulte,
  });
});


export default userController;
