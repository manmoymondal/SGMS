
import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { uploadCSV } from "../middlewares/upload.middleware.js";
import {
  uploadStudents,
  getAllStudents,
  getMyStudentProfile,
} from "../controllers/student.controllers.js";
import { getMyMarks } from "../controllers/marks.controllers.js";

const router = express.Router();

router.post(
  "/upload",
  authenticateUser,
  authorizeRoles("ADMIN"),
  uploadCSV,
  uploadStudents
);

router.get(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getAllStudents
);

router.get(
  "/me/marks",
  authenticateUser,
  authorizeRoles("STUDENT"),
  getMyMarks
);

router.get(
  "/me",
  authenticateUser,
  authorizeRoles("STUDENT"),
  getMyStudentProfile
);

export default router;
