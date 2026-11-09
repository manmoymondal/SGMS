import express from "express";

import {
  createTeacher,
  getAllTeachers,
  getTeacherById,
  getAssignedCourses,
} from "../controllers/teacher.controllers.js";

const router = express.Router();

router.post("/", createTeacher);
router.get("/", getAllTeachers);
router.get("/courses", getAssignedCourses);
router.get("/:id", getTeacherById);

export default router;