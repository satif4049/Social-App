import express  from "express"
import envConfig from "./Configs/env.config.js"
import authController from "./Modules/Auth/auth.controller.js"
import globalErrorHandler from "./Middlewares/golobal-error-handler-middleware.js"
import dpConnection from "./DB/db.connection.js"
import { redisConnection } from "./Commen/Clints/redis.clint.js"
import userController from "./Modules/User/user.controller.js"
import cors from "cors"
import postController from "./Modules/Post/post.controller.js"

import { mainSchema } from "./GraphQL/main.schema.js"
import { createHandler } from "graphql-http/lib/use/express"
const app:express.Application = express()
await dpConnection();
await redisConnection();
app.use(cors(),express.json())

app.get("/" , (req:express.Request , res:express.Response)=>{
    res.json("helooo")
})


app.use(
  "/graphQl",
  createHandler({schema:mainSchema})
);


app.use("/auth" , authController)
app.use("/user", userController);
app.use("/post", postController);
app.use(globalErrorHandler);



const port = envConfig.port
app.listen(port , ()=>{
    console.log(`App run on port : ${port}`);
    
})