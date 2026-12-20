
import { unlink } from "fs/promises";

import {
  uploadMarks as uploadMarksService,
  getCourseMarks as getCourseMarksService,
  getMyMarks as getMyMarksService,
  getStudentCourseMarks as getStudentCourseMarksService,
} from "../services/marks.services.js";

export const uploadMarks = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a CSV file",
    });
  }

  try {
    const result = await uploadMarksService({
      filePath: req.file.path,
      courseId: req.params.courseId,
      userId: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Marks uploaded successfully",
      data: result,
    });
  } catch (error) {
    console.error("Marks upload error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Marks upload failed",
      ...(error.details && { errors: error.details }),
    });
  } finally {
    await unlink(req.file.path).catch((error) => {
      console.error("Temporary file cleanup failed:", error);
    });
  }
};



export const getCourseMarks = async (req, res) => {
  try {
    const marks = await getCourseMarksService({
      userId: req.user.userId,
      courseId: req.params.courseId,
    });

    return res.status(200).json({
      success: true,
      count: marks.length,
      data: marks,
    });
  } catch (error) {
    console.error("Get course marks error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch course marks",
    });
  }
};


export const getMyMarks = async (req, res) => {
  try {
    const marks = await getMyMarksService({
      userId: req.user.userId,
    });

    return res.status(200).json({
      success: true,
      count: marks.length,
      data: marks,
    });
  } catch (error) {
    console.error("Get my marks error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch marks",
    });
  }
};


export const getStudentCourseMarks = async (req, res) => {
  try {
    const marks = await getStudentCourseMarksService({
      userId: req.user.userId,
      courseId: req.params.courseId,
      rollNo: req.params.rollNo,
    });

    return res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    console.error("Get student course marks error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch student marks",
    });
  }
};
