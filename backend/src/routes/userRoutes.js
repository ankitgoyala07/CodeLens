import { Router } from "express";
import { getUsers, changeUserRole } from "../controllers/userController.js";
import { authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authorize("admin"));

router.get("/", getUsers);
router.patch("/:id/role", changeUserRole);

export default router;
