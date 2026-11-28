import { Router } from "express";
import { visitorTracker } from "../controllers/tracker";

const router = Router();

router.post('/track', visitorTracker);

export default router;