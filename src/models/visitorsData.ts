import { model, Schema } from "mongoose";
import IVisitorData from '../interfaces/visitorData';

const VisitorDataSchema = new Schema<IVisitorData>({
    browserData: {
        type: Object
    },
    screenData: {
        type: Object
    },
    deviceData: {
        type: Object
    },
    websiteData: {
        type: Object
    },
    ip: {
        type: String
    },
    location:{
        type: Object
    },
    serverTimestamp: {
        type: Date,
        default: Date.now
    },
    clientTimestamp: {
        type: String
    },
}, {
    timestamps: true
})


const Visitor = model<IVisitorData>('vistorData', VisitorDataSchema)
export default Visitor