/*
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
*/

import express from "express";

import {
  createTeacher,
  getAllTeachers,
  getTeacherById,
  getAssignedCourses,
} from "../controllers/teacher.controllers.js";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

// Admin only
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createTeacher
);

router.get(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getAllTeachers
);

// Admin and Teacher (must be registered before "/:id")
router.get(
  "/courses",
  authenticateUser,
  authorizeRoles("ADMIN", "TEACHER"),
  getAssignedCourses
);

router.get(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  getTeacherById
);

export default router;