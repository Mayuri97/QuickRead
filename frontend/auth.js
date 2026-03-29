// ================= SIGNUP =================
function signup() {

    var name = document.getElementById("signupName").value;
    var email = document.getElementById("signupEmail").value;
    var password = document.getElementById("signupPassword").value;

    localStorage.setItem("userName", name);
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userPassword", password);

    alert("Account Created Successfully!");
    window.location.href = "login.html";
}


// ================= LOGIN =================
function login() {

    var email = document.getElementById("loginEmail").value;
    var password = document.getElementById("loginPassword").value;

    var storedEmail = localStorage.getItem("userEmail");
    var storedPassword = localStorage.getItem("userPassword");

    if (email == storedEmail && password == storedPassword) {

        localStorage.setItem("isLoggedIn", "true");
        alert("Login Successful!");
        window.location.href = "index.html"; // change if needed

    } else {
        alert("Invalid Email or Password!");
    }
}