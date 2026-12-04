
const API_URL = "http://localhost:5000/api";

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");
const message = document.getElementById("message");

const switchText = document.getElementById("switchText");
const switchLink = document.getElementById("switchLink");
const switchSection = document.getElementById("switchSection");

const profileSection = document.getElementById("profileSection");
const logoutButton = document.getElementById("logoutButton");

let isLogin = false;


// ========================================
// SHOW MESSAGE
// ========================================

function showMessage(text, success = false) {
    message.textContent = text;

    message.style.color = success
        ? "#15803d"
        : "#dc2626";
}


// ========================================
// SWITCH BETWEEN LOGIN AND REGISTRATION
// ========================================

function showAuthForm(loginMode) {

    isLogin = loginMode;

    registerForm.classList.toggle("hidden", isLogin);
    loginForm.classList.toggle("hidden", !isLogin);

    profileSection.classList.add("hidden");
    switchSection.classList.remove("hidden");

    title.textContent = isLogin
        ? "Welcome Back"
        : "Create Account";

    subtitle.textContent = isLogin
        ? "Log in to your ReadAble account."
        : "Welcome! Please enter your details.";

    switchText.textContent = isLogin
        ? "Don't have an account?"
        : "Already have an account?";

    switchLink.textContent = isLogin
        ? "Register"
        : "Login";

    message.textContent = "";
}

switchLink.addEventListener("click", function (event) {

    event.preventDefault();

    showAuthForm(!isLogin);
});


// ========================================
// REGISTRATION
// ========================================

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const firstName = document
        .getElementById("firstName").value.trim();

    const lastName = document
        .getElementById("lastName").value.trim();

    const email = document
        .getElementById("email").value.trim();

    const password = document
        .getElementById("regPassword").value;

    const name = firstName + " " + lastName;

    if (!firstName || !lastName) {

        showMessage("Please enter your full name.");

        return;
    }

    if (password.length < 8) {

        showMessage(
            "Password must be at least 8 characters."
        );

        return;
    }

    const button = registerForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Registering...";

    try {

        const response = await fetch(
            `${API_URL}/auth/register`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Registration failed"
            );
        }

        registerForm.reset();

        showAuthForm(true);

        document.getElementById("loginEmail").value = email;

        showMessage(
            "Account created successfully! Please log in.",
            true
        );

    } catch (error) {

        showMessage(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Register";
    }
});


// ========================================
// LOGIN
// ========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document
        .getElementById("loginEmail").value.trim();

    const password = document
        .getElementById("loginPassword").value;

    const button = loginForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Logging in...";

    try {

        const response = await fetch(
            `${API_URL}/auth/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Login failed"
            );
        }

        // Save JWT

        sessionStorage.setItem("token", data.token);

        loginForm.reset();

        // Load protected profile

        await loadProfile();

    } catch (error) {

        showMessage(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Login";
    }
});


// ========================================
// LOAD PROTECTED USER PROFILE
// ========================================

async function loadProfile() {

    const token = sessionStorage.getItem("token");

    if (!token) {

        showAuthForm(true);

        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/profile`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const user = await response.json();

        if (response.status === 401) {

            sessionStorage.removeItem("token");

            showAuthForm(true);

            showMessage("Session expired. Please log in.");

            return;
        }

        if (!response.ok) {

            throw new Error(
                user.error || "Could not load profile"
            );
        }

        registerForm.classList.add("hidden");
        loginForm.classList.add("hidden");
        switchSection.classList.add("hidden");

        profileSection.classList.remove("hidden");

        title.textContent = "My Account";

        subtitle.textContent = "Welcome to ReadAble!";

        document.getElementById("profileName").textContent =
            user.name;

        document.getElementById("profileEmail").textContent =
            user.email;

        document.getElementById("profileRole").textContent =
            user.role;

        showMessage(
            "Welcome, " + user.name + "!",
            true
        );

    } catch (error) {

        showMessage(error.message);
    }
}


// ========================================
// LOGOUT
// ========================================

logoutButton.addEventListener("click", function () {

    sessionStorage.removeItem("token");

    showAuthForm(true);

    showMessage(
        "You have logged out successfully.",
        true
    );
});


// ========================================
// CHECK EXISTING SESSION
// ========================================

if (sessionStorage.getItem("token")) {

    loadProfile();

} else {

    showAuthForm(false);
}
