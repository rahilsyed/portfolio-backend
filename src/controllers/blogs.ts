import { Request, Response } from "express";
import { errorResponse, notFoundResponse, successResponse, validationError } from "../helpers/api-responses";
import utils from "../helpers/utils";
import User from "../models/user";
import Blog from "../models/blog";
import constants from '../helpers/constants'
import { UploadedFile } from "express-fileupload";
import logging from "../config/logging";
import { blogDataUpdate } from "../interfaces/blog";


export const addBlogs = async (req: Request, res: Response) => {
    try {
        const { title, description, category } = req.body;
        if (!title || !description || !category) {
            return validationError(res, 'Missing required fields');
        }
        const userId = utils.getUserId(req);
        const userExists = await User.findOne({ _id: userId });
        if (!userExists) {
            return notFoundResponse(res, 'User does not exist in database');
        }
        if (userExists.role !== constants.ROLES.ADMIN) {
            return validationError(res, 'only admin can add posts')
        }
        const image = req.files?.image as UploadedFile | undefined;
        let uploadedImageUrl = '';
        if (image) {
            uploadedImageUrl = await utils.uploadToCloudinary(image.tempFilePath);
        }

        const post = new Blog({
            title,
            description,
            category,
            image: uploadedImageUrl,
            author: userExists._id,
        });
        await post.save();

        return successResponse(res, "Blog Posted Successfully", post);
    } catch (error) {
        return errorResponse(res, error.message);
    }
}


export const getBlogs = async (req: Request, res: Response) => {
    try {
        logging.info('get blogs called', `[req]:[${req.ip}]`)
        const posts = await Blog.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).populate('author', 'fullName');
        if (!posts) {
            return notFoundResponse(res, 'No Blogs Found');
        }
        return successResponse(res, "All blogs Fetched ", posts);
    } catch (error) {
        return errorResponse(res, error.message);
    }
}
export const getBlog = async (req: Request, res: Response) => {
    try {
        const post = await Blog.findById(req.params.id).populate('author', 'fullName');
        if (!post) {
            return notFoundResponse(res, 'Blog not found');
        }
        return successResponse(res, "All blogs Fetched ", post);
    } catch (error) {
        return errorResponse(res, error.message);
    }
}

export const deletePost = async (req: Request, res: Response) => {
    try {
        const userId = utils.getUserId(req);
        const userExists = await User.findById(userId);
        if (!userExists) {
            return validationError(res, 'User doest not exists in database');
        }
        if (userExists.role !== constants.ROLES.ADMIN) {
            return validationError(res, 'Only admin can delete blogs');
        }

        const deleteBlog = await Blog.findByIdAndUpdate(req.params.id, { $set: { isDeleted: true } });
        return successResponse(res, 'Post deleted successfully', deleteBlog);
    } catch (error) {
        return errorResponse(res, error.message);
    }
}

export const updatePost = async (req: Request, res: Response) => {
    try {
        const userId = utils.getUserId(req);
        const blogId = req.params.id;
        if (!blogId) {
            return validationError(res, 'Missing blog Id');
        }
        if (!userId) {
            return validationError(res, 'User not authorized');
        }
        const { title, description, category } = req.body;
        if (!title && !description && !category) {
            return validationError(res, 'Please provide at least one field to update');
        }
        const dataToUpdate: blogDataUpdate = {};

        if (title !== undefined) dataToUpdate.title = title;
        if (description !== undefined) dataToUpdate.description = description;
        if (category !== undefined) dataToUpdate.category = category;

        const updatedBlog = await Blog.findByIdAndUpdate(blogId, {
            $set: dataToUpdate
        }, { new: true })
        return successResponse(res, 'Blog Updated Successsfully', updatedBlog);
    } catch (error) {
        return errorResponse(res, error.message);
    }
}


