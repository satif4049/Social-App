import { PostModel } from "../Models/post.model.js";
import BaseRepository from "./base.repositor.js";
export default class PostRepository extends BaseRepository {
    constructor() {
        super(PostModel);
    }
}
