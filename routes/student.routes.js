
import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { uploadStudentCSV } from "../middlewares/upload.middleware.js";
import {
  uploadStudents,
  getAllStudents,
  getMyStudentProfile,
} from "../controllers/student.controllers.js";

const router = express.Router();

router.post(
  "/upload",
  authenticateUser,
  authorizeRoles("ADMIN"),
  uploadStudentCSV,
  uploadStudents
);

router.get(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getAllStudents
);

router.get(
  "/me",
  authenticateUser,
  authorizeRoles("STUDENT"),
  getMyStudentProfile
);

export default router;
