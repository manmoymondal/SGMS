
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
const assignCourseSelect = document.getElementById("assignCourseSelect");

const populateCourseSelect = (courses) => {
    assignCourseSelect.innerHTML =
        '<option value="">Select a course</option>';

    courses.forEach((course) => {
        const option = document.createElement("option");
        option.value = course.id;
        option.textContent = `${course.courseCode} — ${course.courseName}`;
        assignCourseSelect.appendChild(option);
    });
};

// Load all courses
const loadCourses = async () => {
    try {
        coursesTableBody.innerHTML =
            '<tr><td colspan="4">Loading courses...</td></tr>';

        const response = await apiRequest("/courses");
        const courses = response.data || [];

        populateCourseSelect(courses);

        coursesTableBody.innerHTML = "";

        if (courses.length === 0) {
            coursesTableBody.innerHTML =
                '<tr><td colspan="4">No courses found.</td></tr>';
            return;
        }

        courses.forEach((course) => {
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

        populateCourseSelect([]);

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
// TEACHER MANAGEMENT
// ===================================

const teachersTableBody = document.getElementById("teachersTableBody");
const assignTeacherSelect = document.getElementById("assignTeacherSelect");
const assignmentsTableBody = document.getElementById("assignmentsTableBody");

// Load all teachers and refresh the assignment dropdown
const loadTeachers = async () => {
    try {
        teachersTableBody.innerHTML =
            '<tr><td colspan="3">Loading teachers...</td></tr>';

        const response = await apiRequest("/teachers");
        const teachers = response.data || [];

        assignTeacherSelect.innerHTML =
            '<option value="">Select a teacher</option>';

        teachers.forEach((teacher) => {
            const option = document.createElement("option");
            option.value = teacher.id;
            option.textContent = `${teacher.name} (${teacher.email})`;
            assignTeacherSelect.appendChild(option);
        });

        teachersTableBody.innerHTML = "";

        if (teachers.length === 0) {
            teachersTableBody.innerHTML =
                '<tr><td colspan="3">No teachers found.</td></tr>';
            return;
        }

        teachers.forEach((teacher) => {
            const row = document.createElement("tr");

            [teacher.id, teacher.name, teacher.email].forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            teachersTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Teacher loading error:", error);

        teachersTableBody.innerHTML =
            '<tr><td colspan="3">Failed to load teachers.</td></tr>';
    }
};


// ===================================
// CREATE TEACHER
// ===================================

const showTeacherCreate = document.getElementById("showTeacherCreate");
const teacherCreatePanel = document.getElementById("teacherCreatePanel");
const teacherCreateForm = document.getElementById("teacherCreateForm");
const cancelTeacherCreate = document.getElementById("cancelTeacherCreate");
const teacherCreateMessage = document.getElementById("teacherCreateMessage");
const createTeacherButton = document.getElementById("createTeacherButton");

showTeacherCreate.addEventListener("click", () => {
    teacherCreatePanel.classList.remove("hidden");

    teacherCreateMessage.textContent = "";
    teacherCreateMessage.className = "form-message";
});

cancelTeacherCreate.addEventListener("click", () => {
    teacherCreatePanel.classList.add("hidden");

    teacherCreateForm.reset();

    teacherCreateMessage.textContent = "";
    teacherCreateMessage.className = "form-message";
});

teacherCreateForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    teacherCreateMessage.textContent = "";
    teacherCreateMessage.className = "form-message";

    const name = document.getElementById("teacherName").value.trim();
    const email = document.getElementById("teacherEmail").value.trim();
    const password = document.getElementById("teacherPassword").value;

    if (!name || !email || !password) {
        teacherCreateMessage.textContent = "Name, email and password are required.";
        teacherCreateMessage.className = "form-message error";
        return;
    }

    createTeacherButton.disabled = true;
    createTeacherButton.textContent = "Creating...";

    try {
        const response = await apiRequest("/teachers", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });

        teacherCreateForm.reset();

        teacherCreateMessage.textContent =
            `${response.message}: ${response.data.name} (${response.data.user.email})`;
        teacherCreateMessage.className = "form-message success";

        await loadTeachers();
        await loadDashboardStats();

    } catch (error) {
        console.error("Teacher creation error:", error);

        teacherCreateMessage.textContent = error.message;
        teacherCreateMessage.className = "form-message error";

    } finally {
        createTeacherButton.disabled = false;
        createTeacherButton.textContent = "Create Teacher";
    }
});


// ===================================
// TEACHER ASSIGNMENTS
// ===================================

const assignTeacherForm = document.getElementById("assignTeacherForm");
const assignTeacherMessage = document.getElementById("assignTeacherMessage");
const assignTeacherButton = document.getElementById("assignTeacherButton");

// Load teachers with their assigned courses
const loadAssignments = async () => {
    try {
        assignmentsTableBody.innerHTML =
            '<tr><td colspan="3">Loading assignments...</td></tr>';

        const response = await apiRequest("/teachers/courses");
        const teachers = response.data || [];

        assignmentsTableBody.innerHTML = "";

        if (teachers.length === 0) {
            assignmentsTableBody.innerHTML =
                '<tr><td colspan="3">No assignments found.</td></tr>';
            return;
        }

        teachers.forEach((teacher) => {
            const row = document.createElement("tr");

            const coursesText = teacher.courses.length
                ? teacher.courses
                    .map((course) => `${course.courseCode} — ${course.courseName}`)
                    .join(", ")
                : "No courses assigned";

            [teacher.name, teacher.email, coursesText].forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            assignmentsTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Assignments loading error:", error);

        assignmentsTableBody.innerHTML =
            '<tr><td colspan="3">Failed to load assignments.</td></tr>';
    }
};

assignTeacherForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    assignTeacherMessage.textContent = "";
    assignTeacherMessage.className = "form-message";

    const teacherId = Number(assignTeacherSelect.value);
    const courseId = Number(assignCourseSelect.value);

    if (!teacherId || !courseId) {
        assignTeacherMessage.textContent =
            "Please select both a teacher and a course.";
        assignTeacherMessage.className = "form-message error";
        return;
    }

    assignTeacherButton.disabled = true;
    assignTeacherButton.textContent = "Assigning...";

    try {
        const response = await apiRequest(`/courses/${courseId}/assign-teacher`, {
            method: "POST",
            body: JSON.stringify({ teacherId }),
        });

        assignTeacherMessage.textContent = response.message;
        assignTeacherMessage.className = "form-message success";

        assignTeacherForm.reset();

        await loadAssignments();

    } catch (error) {
        console.error("Teacher assignment error:", error);

        assignTeacherMessage.textContent = error.message;
        assignTeacherMessage.className = "form-message error";

    } finally {
        assignTeacherButton.disabled = false;
        assignTeacherButton.textContent = "Assign Teacher";
    }
});


// ===================================
// INITIAL DASHBOARD LOAD
// ===================================

loadDashboardStats();
loadCourses();
loadStudents();
loadTeachers();
loadAssignments();
