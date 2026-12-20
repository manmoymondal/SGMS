
// ===================================
// ADMIN AUTHENTICATION & ACCESS
// ===================================

const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

// Protect this page from unauthenticated users
if (!token || user?.role !== "ADMIN") {
    window.location.replace("/");
} else {
    document.getElementById("adminName").textContent = user.email;
}


// ===================================
// LOGOUT
// ===================================

document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("/");
});


// ===================================
// DASHBOARD STATISTICS
// ===================================

const loadDashboardStats = async () => {
    try {
        const [students, teachers, courses] = await Promise.all([
            apiRequest("/students"),
            apiRequest("/teachers"),
            apiRequest("/courses"),
        ]);

        document.getElementById("studentCount").textContent =
            students.count;

        document.getElementById("teacherCount").textContent =
            teachers.data.length;

        document.getElementById("courseCount").textContent =
            courses.data.length;

    } catch (error) {
        console.error("Dashboard loading error:", error);

        document.getElementById("studentCount").textContent = "—";
        document.getElementById("teacherCount").textContent = "—";
        document.getElementById("courseCount").textContent = "—";
    }
};


// ===================================
// COURSE MANAGEMENT
// ===================================

const coursesTableBody = document.getElementById("coursesTableBody");

// Load all courses
const loadCourses = async () => {
    try {
        coursesTableBody.innerHTML =
            '<tr><td colspan="4">Loading courses...</td></tr>';

        const response = await apiRequest("/courses");

        coursesTableBody.innerHTML = "";

        if (!response.data || response.data.length === 0) {
            coursesTableBody.innerHTML =
                '<tr><td colspan="4">No courses found.</td></tr>';
            return;
        }

        response.data.forEach((course) => {
            const row = document.createElement("tr");

            const values = [
                course.courseCode,
                course.courseName,
                course.credits,
                course.semester,
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            coursesTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Course loading error:", error);

        coursesTableBody.innerHTML =
            '<tr><td colspan="4">Failed to load courses.</td></tr>';
    }
};


// ===================================
// COURSE CSV UPLOAD
// ===================================

const showCourseUpload = document.getElementById("showCourseUpload");
const courseUploadPanel = document.getElementById("courseUploadPanel");
const courseUploadForm = document.getElementById("courseUploadForm");
const cancelCourseUpload = document.getElementById("cancelCourseUpload");
const courseUploadMessage = document.getElementById("courseUploadMessage");
const uploadCourseButton = document.getElementById("uploadCourseButton");
const courseCSV = document.getElementById("courseCSV");


// Open CSV upload panel
showCourseUpload.addEventListener("click", () => {
    courseUploadPanel.classList.remove("hidden");

    courseUploadMessage.textContent = "";
    courseUploadMessage.className = "form-message";
});


// Close CSV upload panel
cancelCourseUpload.addEventListener("click", () => {
    courseUploadPanel.classList.add("hidden");

    courseUploadForm.reset();

    courseUploadMessage.textContent = "";
    courseUploadMessage.className = "form-message";
});


// Submit CSV upload
courseUploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!courseCSV.files.length) {
        courseUploadMessage.textContent = "Please select a CSV file.";
        courseUploadMessage.className = "form-message error";
        return;
    }

    const formData = new FormData();

    formData.append("file", courseCSV.files[0]);

    uploadCourseButton.disabled = true;
    uploadCourseButton.textContent = "Uploading...";

    try {
        const response = await apiRequest("/courses/upload", {
            method: "POST",
            body: formData,
        });

        courseUploadMessage.textContent =
            `${response.message}. ${response.data.count} courses uploaded successfully.`;

        courseUploadMessage.className = "form-message success";

        courseUploadForm.reset();

        // Refresh courses table and dashboard statistics
        await loadCourses();
        await loadDashboardStats();

    } catch (error) {
        console.error("Course upload error:", error);

        courseUploadMessage.textContent = error.message;
        courseUploadMessage.className = "form-message error";

    } finally {
        uploadCourseButton.disabled = false;
        uploadCourseButton.textContent = "Upload CSV";
    }
});


// ===================================
// STUDENT MANAGEMENT
// ===================================

const studentsTableBody = document.getElementById("studentsTableBody");

// Load all students
const loadStudents = async () => {
    try {
        studentsTableBody.innerHTML =
            '<tr><td colspan="4">Loading students...</td></tr>';

        const response = await apiRequest("/students");

        studentsTableBody.innerHTML = "";

        if (!response.data || response.data.length === 0) {
            studentsTableBody.innerHTML =
                '<tr><td colspan="4">No students found.</td></tr>';
            return;
        }

        response.data.forEach((student) => {
            const row = document.createElement("tr");

            const values = [
                student.rollNo,
                student.name,
                student.department,
                student.currentSemester,
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            studentsTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Student loading error:", error);

        studentsTableBody.innerHTML =
            '<tr><td colspan="4">Failed to load students.</td></tr>';
    }
};


// ===================================
// STUDENT CSV UPLOAD
// ===================================

const showStudentUpload = document.getElementById("showStudentUpload");
const studentUploadPanel = document.getElementById("studentUploadPanel");
const studentUploadForm = document.getElementById("studentUploadForm");
const cancelStudentUpload = document.getElementById("cancelStudentUpload");
const studentUploadMessage = document.getElementById("studentUploadMessage");
const uploadStudentButton = document.getElementById("uploadStudentButton");
const studentCSV = document.getElementById("studentCSV");


// Open CSV upload panel
showStudentUpload.addEventListener("click", () => {
    studentUploadPanel.classList.remove("hidden");

    studentUploadMessage.textContent = "";
    studentUploadMessage.className = "form-message";
});


// Close CSV upload panel
cancelStudentUpload.addEventListener("click", () => {
    studentUploadPanel.classList.add("hidden");

    studentUploadForm.reset();

    studentUploadMessage.textContent = "";
    studentUploadMessage.className = "form-message";
});


// Submit CSV upload
studentUploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!studentCSV.files.length) {
        studentUploadMessage.textContent = "Please select a CSV file.";
        studentUploadMessage.className = "form-message error";
        return;
    }

    const formData = new FormData();

    formData.append("file", studentCSV.files[0]);

    uploadStudentButton.disabled = true;
    uploadStudentButton.textContent = "Uploading...";

    try {
        const response = await apiRequest("/students/upload", {
            method: "POST",
            body: formData,
        });

        studentUploadMessage.textContent =
            `${response.message}. ${response.data.count} students uploaded successfully.`;

        studentUploadMessage.className = "form-message success";

        studentUploadForm.reset();

        // Refresh students table and dashboard statistics
        await loadStudents();
        await loadDashboardStats();

    } catch (error) {
        console.error("Student upload error:", error);

        studentUploadMessage.textContent = error.message;
        studentUploadMessage.className = "form-message error";

    } finally {
        uploadStudentButton.disabled = false;
        uploadStudentButton.textContent = "Upload CSV";
    }
});


// ===================================
// INITIAL DASHBOARD LOAD
// ===================================

loadDashboardStats();
loadCourses();
loadStudents();
