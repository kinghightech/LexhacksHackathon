import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  projectId: "lexhacks-hackathon",
  appId: "1:681362460838:web:26147eac10451ae2136467",
  storageBucket: "lexhacks-hackathon.firebasestorage.app",
  apiKey: "AIzaSyDxdc9p0NqcFIRCUNrTg6HL6HImin_AK5s",
  authDomain: "lexhacks-hackathon.firebaseapp.com",
  messagingSenderId: "681362460838",
  measurementId: "G-FRWRJ0XMZW"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const signInTab = document.querySelector("#show-sign-in");
const signUpTab = document.querySelector("#show-sign-up");
const signInForm = document.querySelector("#sign-in-form");
const signUpForm = document.querySelector("#sign-up-form");
const profilePanel = document.querySelector("#profile-panel");
const statusMessage = document.querySelector("#status-message");
const signOutButton = document.querySelector("#sign-out-button");

const profileName = document.querySelector("#profile-name");
const profileEmail = document.querySelector("#profile-email");
const profileUid = document.querySelector("#profile-uid");
const profileCreated = document.querySelector("#profile-created");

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

function setSignedInState(user) {
  const isSignedIn = Boolean(user);

  signInForm.hidden = isSignedIn;
  signUpForm.hidden = isSignedIn;
  signInTab.hidden = isSignedIn;
  signUpTab.hidden = isSignedIn;
  profilePanel.hidden = !isSignedIn;

  if (!user) {
    profileName.textContent = "Profile";
    profileEmail.textContent = "";
    profileUid.textContent = "";
    profileCreated.textContent = "";
    return;
  }

  profileName.textContent = user.displayName || "Profile";
  profileEmail.textContent = user.email || "";
  profileUid.textContent = user.uid;
  profileCreated.textContent = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleString()
    : "";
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
    setStatus("");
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
    await credential.user.reload();
    signUpForm.reset();
    setSignedInState(auth.currentUser);
    setStatus("");
  } catch (error) {
    setStatus(authErrorMessage(error), true);
  }
});

signOutButton.addEventListener("click", async () => {
  await signOut(auth);
  showAuthForm("sign-in");
});

onAuthStateChanged(auth, (user) => {
  setSignedInState(user);
});
