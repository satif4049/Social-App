import { IUser } from "../../Commen/Interface/user.interface.js";
import User from "../Models/user.model.js";
import BaseRepository from "./base.repositor.js";


export default class UserRepository extends BaseRepository<IUser>{
      constructor(){
        super(User)
      }
}