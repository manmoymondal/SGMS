import {
  getCourses as getCoursesService,
  getCourseById as getCourseByIdService,
  createCourse as createCourseService
} from "../services/course.services.js";


export const getCourses = async (req, res) => {
  try {
    const courses = await getCoursesService();

    return res.status(200).json({
      success: true,
      data: courses,
    });

  } catch (error) {
    console.error("Error fetching courses:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
    });
  }
};


export const getCourseById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await getCourseByIdService(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: course,
    });

  } catch (error) {
    console.error("Error fetching course:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course",
    });
  }
};




export const createCourse = async (req, res) => {
  try {
    const { courseCode, courseName, credits, semester } = req.body;

    // Validate required fields
    if (!courseCode || !courseName || credits === undefined || semester === undefined) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Validate credits and semester
    if (!Number.isInteger(credits) || credits <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credits must be a positive integer"
      });
    }

    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
      return res.status(400).json({
        success: false,
        message: "Semester must be between 1 and 8"
      });
    }

    const course = await createCourseService({
      courseCode: courseCode.trim(),
      courseName: courseName.trim(),
      credits,
      semester
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course
    });

  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    console.error("Error creating course:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create course"
    });
  }
};