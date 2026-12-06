import { Router } from "express";
import { fetchAllVisitorsData, visitorTracker } from "../controllers/tracker";
import authenticate from "../middlewares/authenticate";

const router = Router();

router.post('/track', visitorTracker);
router.get('/getAll', authenticate, fetchAllVisitorsData)
export default router;