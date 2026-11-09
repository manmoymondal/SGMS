import {
  createTeacher as createTeacherService,
  getAllTeachers as getAllTeachersService,
  getTeacherById as getTeacherByIdService,
  getAssignedCourses as getAssignedCoursesService,
  getTeacherByUserId as getTeacherByUserIdService,
} from "../services/teacher.services.js";

/---Create Teacher---/

export const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    const teacher = await createTeacherService({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      data: teacher,
    });

  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error creating teacher:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create teacher",
    });
  }
};


/----View All Teachers----/

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await getAllTeachersService();

    return res.status(200).json({
      success: true,
      data: teachers,
    });
  } catch (error) {
    console.error("Error fetching teachers:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teachers",
    });
  }
};


/---View Teacher By ID---/

export const getTeacherById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher ID",
      });
    }

    const teacher = await getTeacherByIdService(id);

    return res.status(200).json({
      success: true,
      data: teacher,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error fetching teacher:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teacher",
    });
  }
};


/---See Assigned Courses Of Teacher----/ 

export const getAssignedCourses = async (req, res) => {
  try {
    const { role, userId } = req.user;

    let teacherId;

    if (role === "ADMIN") {
      // Admin must specify which teacher's courses to view
      teacherId = Number(req.query.teacherId);

      if (!Number.isInteger(teacherId) || teacherId <= 0) {
        return res.status(400).json({
          success: false,
          message: "A valid teacherId is required",
        });
      }
    } else if (role === "TEACHER") {
      // Find the Teacher profile linked to the logged-in User
      const teacher = await getTeacherByUserIdService(userId);

      teacherId = teacher.id;
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const courses = await getAssignedCoursesService(teacherId);

    return res.status(200).json({
      success: true,
      data: courses,
    });

  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error fetching assigned courses:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned courses",
    });
  }
};