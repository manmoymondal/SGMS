/*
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
*/



import express from "express";

import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  assignTeacher,
  uploadCourses,
} from "../controllers/course.controllers.js";

import { uploadCSV } from "../middlewares/upload.middleware.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();


// All course management APIs are Admin-only

router.get(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getCourses
);

router.post(
  "/upload",
  authenticateUser,
  authorizeRoles("ADMIN"),
  uploadCSV,
  uploadCourses
);

router.get(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getCourseById
);

router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createCourse
);

router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateCourse
);

router.post(
  "/:id/assign-teacher",
  authenticateUser,
  authorizeRoles("ADMIN"),
  assignTeacher
);

export default router;