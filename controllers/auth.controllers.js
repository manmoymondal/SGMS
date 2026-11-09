import { loginUser as loginUserService,
    registerStudent as registerStudentService,
} from "../services/auth.services.js";

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await loginUserService({
      email: email.trim().toLowerCase(),
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};


/---Resgister Student---/

export const registerStudent = async (req, res) => {
  try {
    const { name, email, password, rollNo } = req.body;

    // Validate required fields
    if (!name || !email || !password || !rollNo) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and roll number are required",
      });
    }

    const user = await registerStudentService({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      rollNo: rollNo.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Student registered successfully",
      data: user,
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Student registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Student registration failed",
    });
  }
};
