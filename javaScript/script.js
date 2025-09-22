import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "./auth.js";

import { auth, db } from "./config.js";
import { doc, setDoc } from "./db.js";

document.addEventListener("DOMContentLoaded", () => {
  const sign_in_btn = document.getElementById("sign-in-btn");
  const sign_up_btn = document.getElementById("sign-up-btn");
  const container = document.querySelector(".container");

  sign_up_btn.addEventListener("click", () => {
    container.classList.add("sign-up-mode");
  });

  sign_in_btn.addEventListener("click", () => {
    container.classList.remove("sign-up-mode");
  });
  document.getElementById("login-btn").addEventListener("click", login);
  document.getElementById("register-btn").addEventListener("click", register);

  function register() {
    let fullName = document.getElementById("full-name");
    let email = document.getElementById("email");
    let password = document.getElementById("password");

    if (
      fullName.value.trim() === "" ||
      email.value.trim() === "" ||
      password.value.trim() === ""
    ) {
      alert("Please enter your credentials.");
      return;
    }
    if (password.value.trim().length < 6) {
      alert("Please enter a password with at least 6 characters.");
      password.value = "";
      return;
    } else {
      createUserWithEmailAndPassword(auth, email.value, password.value)
        .then(async (userCredential) => {
          // Signed up
          const user = userCredential.user;
          await addUserToDb(email.value, fullName.value, user.uid);

          fullName.value = "";
          email.value = "";
          password.value = "";
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          console.log(errorMessage);
        })
        .then(() => window.location.replace("home.html"));
    }
  }
  function login() {
    let email = document.getElementById("login-email");
    let password = document.getElementById("login-password");
    if (email.value.trim() === "" && password.value.trim() === "") {
      alert("Please enter your credentials.");
      return;
    }
    if (password.value.trim().length < 6) {
      alert("Please enter a password with at least 6 characters.");
      password.value = "";
      return;
    }
    signInWithEmailAndPassword(auth, email.value, password.value)
      .then((userCredential) => {
        // Signed in
        const user = userCredential.user;
        window.location.replace("home.html");
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        alert("Invalid credentials");
        return;
      });
    email.value = "";
    password.value = "";
  }
  async function addUserToDb(email, userName, userId) {
    await setDoc(doc(db, "users", userId), {
      email,
      userName,
      userId,
    });
  }

  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    const icon = btn.querySelector("i");
    const input = btn.closest(".input-box").querySelector("input");

    btn.addEventListener("mousedown", (e) => {
      e.preventDefault(); 

      if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
      } else {
        input.type = "password";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
      }

      input.focus(); 
    });
  });
});
