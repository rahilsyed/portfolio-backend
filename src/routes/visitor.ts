import { Router } from "express";
import { deleteVisitorData, fetchAllVisitorsData, updateIp, visitorTracker } from "../controllers/tracker";
import authenticate from "../middlewares/authenticate";

const router = Router();

router.post('/track', visitorTracker);
router.get('/getAll', authenticate, fetchAllVisitorsData)
router.delete('/deleteOne/:id',authenticate,deleteVisitorData)
router.patch('/updateIp/:id',authenticate,updateIp)
export default router;