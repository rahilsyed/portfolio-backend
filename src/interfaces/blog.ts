import { ObjectId } from "mongoose";


export type blogDataUpdate = {
    title?: string;
    description?: string;
    category?: string
}

export default interface IBlogs {
    _id: ObjectId;
    title: String;
    description: String;
    image: String;
    category: String;
    isDeleted: Boolean;
    author: ObjectId;
}