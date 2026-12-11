
import { IPost } from "../../Commen/Types/interface.type.js";
import { PostModel } from "../Models/post.model.js";
import BaseRepository from "./base.repositor.js";


export default class PostRepository extends BaseRepository<IPost>{
      constructor(){
        super(PostModel)
      }
}