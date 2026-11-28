import { ObjectId } from "mongoose";

export default interface IVisitorData {
    _id: ObjectId;
    ip: String;
    serverTimestamp: Date;
    browserData:Object;
    screenData:Object;
    deviceData:Object;
    websiteData:Object;
    clientTimestamp:String
}