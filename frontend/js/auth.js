const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");

const registerForm = document.getElementById("registerForm");
const registerButton = document.getElementById("registerButton");
const registerError = document.getElementById("registerError");
const registerSuccess = document.getElementById("registerSuccess");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// ===================================
// PASSWORD VISIBILITY TOGGLES
// ===================================

const setupPasswordToggle = (input, button) => {
    button.addEventListener("click", () => {
        const isPasswordHidden = input.type === "password";

        input.type = isPasswordHidden ? "text" : "password";
        button.textContent = isPasswordHidden ? "Hide" : "Show";
    });
};

setupPasswordToggle(passwordInput, document.getElementById("togglePassword"));
setupPasswordToggle(
    document.getElementById("registerPassword"),
    document.getElementById("toggleRegisterPassword")
);


// ===================================
// FORM SWITCHING
// ===================================

const showLoginSection = () => {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    registerError.textContent = "";
    registerSuccess.textContent = "";
};

const showRegisterSection = () => {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");

    loginError.textContent = "";
    registerError.textContent = "";
    registerSuccess.textContent = "";
};

document.getElementById("showRegister").addEventListener("click", () => {
    showRegisterSection();
});

document.getElementById("showLogin").addEventListener("click", () => {
    showLoginSection();
});


// ===================================
// LOGIN
// ===================================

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

    loginError.className = "error-message";
    loginError.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    const email = emailInput.value.trim();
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


// ===================================
// STUDENT REGISTRATION
// ===================================

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    registerError.textContent = "";
    registerSuccess.textContent = "";
    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    const name = document.getElementById("registerName").value.trim();
    const rollNo = document.getElementById("registerRollNo").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
        const response = await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({
                name,
                rollNo,
                email,
                password,
            }),
        });

        registerForm.reset();

        showLoginSection();

        // Pre-fill the login email and confirm account creation
        emailInput.value = email;
        passwordInput.value = "";
        loginError.textContent = "";
        loginError.className = "success-message";
        loginError.textContent = response.message || "Student registered successfully. You can now sign in.";

    } catch (error) {
        registerError.textContent = error.message;
    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Register";
    }
});

// Reset login message styling when the user edits the form again
loginForm.addEventListener("input", () => {
    if (loginError.className === "success-message") {
        loginError.className = "error-message";
        loginError.textContent = "";
    }
});
