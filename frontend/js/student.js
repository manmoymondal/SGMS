// ===================================
// STUDENT AUTHENTICATION & ACCESS
// ===================================

const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

// Protect this page from unauthenticated users
if (!token || user?.role !== "STUDENT") {
    window.location.replace("/");
} else {
    document.getElementById("studentName").textContent = user.email;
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
// STUDENT PROFILE
// ===================================

const loadProfile = async () => {
    try {
        const response = await apiRequest("/students/me");
        const student = response.data;

        document.getElementById("welcomeHeading").textContent =
            `Welcome back, ${student.name}`;

        document.getElementById("rollNo").textContent = student.rollNo;
        document.getElementById("department").textContent = student.department;
        document.getElementById("semester").textContent = student.currentSemester;

    } catch (error) {
        console.error("Profile loading error:", error);

        document.getElementById("welcomeHeading").textContent =
            "Unable to load profile";

        document.getElementById("rollNo").textContent = "—";
        document.getElementById("department").textContent = "—";
        document.getElementById("semester").textContent = "—";
    }
};


// ===================================
// MY MARKS
// ===================================

const marksTableBody = document.getElementById("marksTableBody");

const loadMarks = async () => {
    try {
        marksTableBody.innerHTML =
            '<tr><td colspan="5">Loading marks...</td></tr>';

        const response = await apiRequest("/students/me/marks");

        marksTableBody.innerHTML = "";

        if (!response.data || response.data.length === 0) {
            marksTableBody.innerHTML =
                '<tr><td colspan="5">No marks published yet.</td></tr>';
            return;
        }

        response.data.forEach((mark) => {
            const row = document.createElement("tr");

            const values = [
                mark.courseCode,
                mark.courseName,
                mark.credits,
                mark.semester,
                mark.marks,
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            marksTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Marks loading error:", error);

        marksTableBody.innerHTML =
            '<tr><td colspan="5">Failed to load marks.</td></tr>';
    }
};


// ===================================
// INITIAL DASHBOARD LOAD
// ===================================

loadProfile();
loadMarks();
