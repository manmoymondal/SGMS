// ===================================
// TEACHER AUTHENTICATION & ACCESS
// ===================================

const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

// Protect this page from unauthenticated users
if (!token || user?.role !== "TEACHER") {
    window.location.replace("/");
} else {
    document.getElementById("teacherName").textContent = user.email;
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
// ASSIGNED COURSES
// ===================================

const coursesTableBody = document.getElementById("coursesTableBody");
const marksSection = document.getElementById("marks");

let selectedCourse = null;

const selectCourse = async (course) => {
    selectedCourse = course;

    marksSection.classList.remove("hidden");

    document.getElementById("selectedCourse").textContent = course.courseCode;
    document.getElementById("marksHeading").textContent =
        `Marks — ${course.courseCode} ${course.courseName}`;

    document.getElementById("marksUploadForm").reset();
    document.getElementById("studentMarkLookupForm").reset();

    const uploadMessage = document.getElementById("marksUploadMessage");
    uploadMessage.textContent = "";
    uploadMessage.className = "form-message";

    const lookupMessage = document.getElementById("studentMarkLookupMessage");
    lookupMessage.textContent = "";
    lookupMessage.className = "form-message";

    await loadCourseMarks(course.id);

    marksSection.scrollIntoView({ behavior: "smooth" });
};

const loadCourses = async () => {
    try {
        coursesTableBody.innerHTML =
            '<tr><td colspan="5">Loading courses...</td></tr>';

        const response = await apiRequest("/teachers/courses");
        const courses = response.data || [];

        document.getElementById("assignedCount").textContent = courses.length;

        coursesTableBody.innerHTML = "";

        if (courses.length === 0) {
            coursesTableBody.innerHTML =
                '<tr><td colspan="5">No courses assigned yet. Contact your administrator.</td></tr>';
            return;
        }

        courses.forEach((course) => {
            const row = document.createElement("tr");

            [course.courseCode, course.courseName, course.credits, course.semester]
                .forEach((value) => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

            const actionCell = document.createElement("td");
            const openButton = document.createElement("button");
            openButton.type = "button";
            openButton.className = "secondary-button";
            openButton.textContent = "Open Marks";

            openButton.addEventListener("click", () => {
                selectCourse(course);
            });

            actionCell.appendChild(openButton);
            row.appendChild(actionCell);

            coursesTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Course loading error:", error);

        coursesTableBody.innerHTML =
            '<tr><td colspan="5">Failed to load assigned courses.</td></tr>';
    }
};


// ===================================
// COURSE MARKS
// ===================================

const marksTableBody = document.getElementById("marksTableBody");

const loadCourseMarks = async (courseId) => {
    try {
        marksTableBody.innerHTML =
            '<tr><td colspan="3">Loading marks...</td></tr>';

        const response = await apiRequest(`/marks/${courseId}`);
        const marks = response.data || [];

        document.getElementById("marksCount").textContent = marks.length;

        marksTableBody.innerHTML = "";

        if (marks.length === 0) {
            marksTableBody.innerHTML =
                '<tr><td colspan="3">No marks uploaded yet for this course.</td></tr>';
            return;
        }

        marks.forEach((mark) => {
            const row = document.createElement("tr");

            [mark.rollNo, mark.name, mark.marks].forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            marksTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Course marks loading error:", error);

        document.getElementById("marksCount").textContent = "—";

        marksTableBody.innerHTML =
            `<tr><td colspan="3">${error.message}</td></tr>`;
    }
};


// ===================================
// UPLOAD MARKS CSV
// ===================================

const marksUploadForm = document.getElementById("marksUploadForm");
const marksCSV = document.getElementById("marksCSV");
const marksUploadMessage = document.getElementById("marksUploadMessage");
const uploadMarksButton = document.getElementById("uploadMarksButton");

marksUploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    marksUploadMessage.textContent = "";
    marksUploadMessage.className = "form-message";

    if (!selectedCourse) {
        marksUploadMessage.textContent = "Please open a course first.";
        marksUploadMessage.className = "form-message error";
        return;
    }

    if (!marksCSV.files.length) {
        marksUploadMessage.textContent = "Please select a CSV file.";
        marksUploadMessage.className = "form-message error";
        return;
    }

    const formData = new FormData();
    formData.append("file", marksCSV.files[0]);

    uploadMarksButton.disabled = true;
    uploadMarksButton.textContent = "Uploading...";

    try {
        const response = await apiRequest(`/marks/upload/${selectedCourse.id}`, {
            method: "POST",
            body: formData,
        });

        marksUploadMessage.textContent =
            `${response.message}. ${response.data.uploadedCount} marks saved.`;
        marksUploadMessage.className = "form-message success";

        marksUploadForm.reset();

        await loadCourseMarks(selectedCourse.id);

    } catch (error) {
        console.error("Marks upload error:", error);

        marksUploadMessage.textContent = error.message;
        marksUploadMessage.className = "form-message error";

    } finally {
        uploadMarksButton.disabled = false;
        uploadMarksButton.textContent = "Upload CSV";
    }
});


// ===================================
// LOOK UP ONE STUDENT'S MARKS
// ===================================

const studentMarkLookupForm = document.getElementById("studentMarkLookupForm");
const studentRollInput = document.getElementById("studentRollInput");
const studentMarkLookupMessage = document.getElementById("studentMarkLookupMessage");
const searchStudentMarksButton = document.getElementById("searchStudentMarksButton");

studentMarkLookupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    studentMarkLookupMessage.textContent = "";
    studentMarkLookupMessage.className = "form-message";

    if (!selectedCourse) {
        studentMarkLookupMessage.textContent = "Please open a course first.";
        studentMarkLookupMessage.className = "form-message error";
        return;
    }

    const rollNo = studentRollInput.value.trim();

    if (!rollNo) {
        studentMarkLookupMessage.textContent = "Please enter a roll number.";
        studentMarkLookupMessage.className = "form-message error";
        return;
    }

    searchStudentMarksButton.disabled = true;
    searchStudentMarksButton.textContent = "Searching...";

    try {
        const response = await apiRequest(
            `/marks/${selectedCourse.id}/${encodeURIComponent(rollNo)}`
        );

        const record = response.data;

        studentMarkLookupMessage.textContent =
            `${record.rollNo} — ${record.name}: ${record.marks} marks`;
        studentMarkLookupMessage.className = "form-message success";

    } catch (error) {
        console.error("Student marks lookup error:", error);

        studentMarkLookupMessage.textContent = error.message;
        studentMarkLookupMessage.className = "form-message error";

    } finally {
        searchStudentMarksButton.disabled = false;
        searchStudentMarksButton.textContent = "Search";
    }
});


// ===================================
// INITIAL DASHBOARD LOAD
// ===================================

loadCourses();
