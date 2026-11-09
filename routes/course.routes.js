import express from "express";

import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  assignTeacher
} from "../controllers/course.controllers.js";

const router = express.Router();

router.get("/", getCourses);
router.get("/:id", getCourseById);
router.post("/", createCourse);
router.patch("/:id", updateCourse);
router.post("/:id/assign-teacher", assignTeacher);

export default router;