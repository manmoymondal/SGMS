
import multer from "multer";

export const errorHandler = (error, req, res, next) => {
  console.error("Error:", error);

  // Handle Multer errors
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "File size must not exceed 2 MB",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  // Handle custom file-filter errors
  if (error.message === "Only CSV files are allowed") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};
