import { CommentModel } from "../Models/comment.model.js";
import BaseRepository from "./base.repositor.js";
export default class CommentRepository extends BaseRepository {
    constructor() {
        super(CommentModel);
    }
}
