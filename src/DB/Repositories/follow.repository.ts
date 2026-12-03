
import { IFollow } from "../../Commen/Types/interface.type.js";
import { FollowModel } from "../Models/follow.model.js";
import BaseRepository from "./base.repositor.js";

export default class FollowRepository extends BaseRepository<IFollow> {
  constructor() {
    super(FollowModel);
  }
}
