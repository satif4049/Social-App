import { FollowModel } from "../Models/follow.model.js";
import BaseRepository from "./base.repositor.js";
export default class FollowRepository extends BaseRepository {
    constructor() {
        super(FollowModel);
    }
}
