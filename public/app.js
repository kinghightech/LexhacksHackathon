import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth } from "/firebase-config.js?v=20260606-2";

const signInTab = document.querySelector("#show-sign-in");
const signUpTab = document.querySelector("#show-sign-up");
const signInForm = document.querySelector("#sign-in-form");
const signUpForm = document.querySelector("#sign-up-form");
const statusMessage = document.querySelector("#status-message");

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function showAuthForm(mode) {
  const showingSignIn = mode === "sign-in";

  signInTab.classList.toggle("active", showingSignIn);
  signUpTab.classList.toggle("active", !showingSignIn);
  signInTab.setAttribute("aria-selected", String(showingSignIn));
  signUpTab.setAttribute("aria-selected", String(!showingSignIn));

  signInForm.classList.toggle("active", showingSignIn);
  signUpForm.classList.toggle("active", !showingSignIn);
  setStatus("");
}

function goToSuccessPage() {
  window.location.assign("/success.html");
}

function authErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "That email already has an account.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled yet.",
    "auth/weak-password": "Use at least 6 characters for the password."
  };

  return messages[error.code] || error.message || "Something went wrong.";
}

signInTab.addEventListener("click", () => showAuthForm("sign-in"));
signUpTab.addEventListener("click", () => showAuthForm("sign-up"));

signInForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("Signing in...");

  const form = new FormData(signInForm);
  const email = String(form.get("email")).trim();
  const password = String(form.get("password"));

  try {
    await signInWithEmailAndPassword(auth, email, password);
    signInForm.reset();
    goToSuccessPage();
  } catch (error) {
    setStatus(authErrorMessage(error), true);
  }
});

signUpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("Creating account...");

  const form = new FormData(signUpForm);
  const displayName = String(form.get("name")).trim();
  const email = String(form.get("email")).trim();
  const password = String(form.get("password"));

  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    signUpForm.reset();
    goToSuccessPage();
  } catch (error) {
    setStatus(authErrorMessage(error), true);
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    goToSuccessPage();
  }
});
