
import { IComment, IPost } from "../../Commen/Types/interface.type.js";
import { CommentModel } from "../Models/comment.model.js";
import BaseRepository from "./base.repositor.js";


export default class CommentRepository extends BaseRepository<IComment>{
      constructor(){
        super(CommentModel)
      }
}