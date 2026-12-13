import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Visitor from "../models/visitorsData";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const MONGO_URI = process.env.MONGODBN; // ✅ matches your .env

const ipsLatLong: Record<string, { lat: string; long: string }> = {
    '172.58.10.187': {
        lat: '44.9354',
        long: '-93.1694'
    },
    '110.226.114.30': {
        lat: '23.0276',
        long: '72.5871'
    },
    '42.105.164.147': {
        lat: '23.0276',
        long: '72.5871'
    },
    '66.33.10.2': {
        lat: '44.8328',
        long: '-93.4396'
    },
    '110.226.114.190': {
        lat: '23.0276',
        long: '72.5871'
    },
    '103.176.11.68': {
        lat: '23.0276',
        long: '72.5871'
    },
    '54.183.149.156':{
        lat: '37.3388',
        long: '-121.8916'
    },
    '13.57.148.235':{
           lat: '37.3388',
        long: '-121.8916'
    },
    '37.203.35.129':{
        lat: '57',
        long: '25'
    },
    '23.106.249.53':{
        lat:'1.3667',
        long:'103.8'
    }

}
const addLatsAndLongs = async () => {
    try {
        if (!MONGO_URI) {
            throw new Error("MONGODBN is not set in .env");
        }
        await mongoose.connect(MONGO_URI);
        console.log("MongoDB connected successfully");

        // One updateMany per IP: every visitor document with that IP gets the same location
        for (const [ip, { lat, long }] of Object.entries(ipsLatLong)) {
            const result = await Visitor.updateMany(
                { ip },
                { $set: { location: { lat, long } } }
            );
            console.log(`${ip} -> matched ${result.matchedCount}, updated ${result.modifiedCount}`);
        }

        // Report any IPs in the DB that have no entry in ipsLatLong
        const allIps = await Visitor.distinct("ip");
        const missing = allIps.filter((ip) => !ipsLatLong[String(ip)]);
        if (missing.length) {
            console.log("IPs with no lat/long mapping:", missing);
        }
    } catch (error) {
        console.log(error);
    } finally {
        await mongoose.disconnect();
    }
}

addLatsAndLongs();
