const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

// Show or hide password
togglePassword.addEventListener("click", () => {
    const isPasswordHidden = passwordInput.type === "password";

    passwordInput.type = isPasswordHidden ? "text" : "password";
    togglePassword.textContent = isPasswordHidden ? "Hide" : "Show";
});

// Redirect users according to their role
const redirectByRole = (role) => {
    const dashboards = {
        ADMIN: "./pages/admin.html",
        TEACHER: "./pages/teacher.html",
        STUDENT: "./pages/student.html",
    };

    const destination = dashboards[role];

    if (!destination) {
        throw new Error("Invalid user role");
    }

    window.location.href = destination;
};

// Handle login form
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginError.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    try {
        const response = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({
                email,
                password,
            }),
        });

        const { token, user } = response.data;

        if (!token || !user?.role) {
            throw new Error("Invalid login response from server");
        }

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        redirectByRole(user.role);

    } catch (error) {
        loginError.textContent = error.message;
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Sign in";
    }
});