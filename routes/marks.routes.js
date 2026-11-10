
import express from "express";
import {
  uploadMarks,
  getCourseMarks,
  getStudentCourseMarks,
} from "../controllers/marks.controllers.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { uploadCSV } from "../middlewares/upload.middleware.js";

const router = express.Router();

//upload marks
router.post(
  "/upload/:courseId",
  authenticateUser,
  authorizeRoles("TEACHER"),
  uploadCSV,
  uploadMarks
);

//Get marks of one student in a course 
router.get(
  "/:courseId/:rollNo",
  authenticateUser,
  authorizeRoles("TEACHER"),
  getStudentCourseMarks
);

//Get all marks in a course
router.get(
  "/:courseId",
  authenticateUser,
  authorizeRoles("TEACHER"),
  getCourseMarks
);

export default router;
