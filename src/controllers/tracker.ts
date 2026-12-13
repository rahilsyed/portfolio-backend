import { Request, Response } from "express";
import {
    errorResponse,
    notFoundResponse,
    successResponse,
    validationError,
} from "../helpers/api-responses";
import Visitor from "../models/visitorsData";
import logging from "../config/logging";
import utils from "../helpers/utils";


const NAMESPACE = "Tracker";

// Resolve the real client IP, taking proxies / CDNs (Vercel, Cloudflare, Nginx) into account
const getClientIp = (req: Request): string => {
    const forwardedFor = req.headers["x-forwarded-for"];
    const candidates = [
        req.headers["cf-connecting-ip"],
        req.headers["x-real-ip"],
        Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(",")[0],
        req.socket.remoteAddress,
        req.ip,
    ];

    const ip = candidates.find((value) => typeof value === "string" && value.trim());
    // Strip IPv4-mapped IPv6 prefix (e.g. ::ffff:127.0.0.1)
    return ip ? (ip as string).trim().replace(/^::ffff:/, "") : "unknown";
};

// navigator.sendBeacon sends text/plain, which express.json() does not parse
const parseBody = (body: any): Record<string, any> | null => {
    if (!body) return null;
    if (typeof body === "string") {
        try {
            return JSON.parse(body);
        } catch {
            return null;
        }
    }
    return typeof body === "object" ? body : null;
};

const isPlainObject = (value: any) =>
    value !== null && typeof value === "object" && !Array.isArray(value);

export const visitorTracker = async (req: Request, res: Response) => {
    try {
        const body = parseBody(req.body);
        if (!body || !Object.keys(body).length) {
            return validationError(res, "Tracking payload is missing");
        }

        const { browserData, screenData, deviceData, websiteData, clientTimestamp } = body;
        if (websiteData.url.includes('localhost')) {
            return validationError(res, 'Server running under development mode')
        }
        const visitor = await Visitor.create({
            ip: getClientIp(req),
            browserData: isPlainObject(browserData) ? browserData : {},
            screenData: isPlainObject(screenData) ? screenData : {},
            deviceData: isPlainObject(deviceData) ? deviceData : {},
            websiteData: {
                ...(isPlainObject(websiteData) ? websiteData : {}),
                // Server-side headers the browser can't spoof via JS
                referer: req.headers["referer"] || null,
                origin: req.headers["origin"] || null,
                userAgentHeader: req.headers["user-agent"] || null,
                acceptLanguageHeader: req.headers["accept-language"] || null,
            },
            clientTimestamp: clientTimestamp ? String(clientTimestamp) : undefined,
            serverTimestamp: new Date(),
        });

        logging.info(NAMESPACE, `Visit tracked - IP: [${visitor.ip}]`);
        return successResponse(res, "Visit tracked", { id: visitor._id });
    } catch (error: any) {
        logging.error(NAMESPACE, error.message, error);
        return errorResponse(res, error.message);
    }
};

export const fetchAllVisitorsData = async (req: Request, res: Response) => {
    try {
        const userId = utils.getUserId(req);
        if (!userId) {
            return validationError(res, 'User Id not found therefore this action cannot be performed')
        }
        const fetchedVisitorsData = await Visitor.find();
        if (!fetchedVisitorsData) {
            return notFoundResponse(res, 'No data found in the data based')
        }
        return successResponse(res, 'Visitors data fetched', fetchedVisitorsData);
    } catch (error: any) {
        return errorResponse(res, error.message)
    }
}


export const deleteVisitorData = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const userId = utils.getUserId(req);
        if (!id || !userId) {
            return validationError(res, "Invalid delete request")
        }
        const deletedVisitorData = await Visitor.findByIdAndDelete(id);
        return successResponse(res, 'Visitor data deleted successfully', deletedVisitorData)
    } catch (error) {
        return errorResponse(res, error.message);
    }
}


export const updateIp = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const userId = utils.getUserId(req);
        const { lat, long } = req.body;
        if (!lat || !long || !id || !userId) {
            return validationError(res, 'Missing required Fields')
        }
        const updateData = await Visitor.findByIdAndUpdate(id, {
            $set: {
                location: {
                    lat: lat,
                    long: long
                }
            }
        }, { new: true });
        if (!updateData) {
            return validationError(res, 'Updation Failed: Id not Found')
        };
        return successResponse(res, "Ip address addeded Successfully", updateData);
    } catch (err: any) {
        return errorResponse(res, err.message)
    }
}