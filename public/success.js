import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth } from "/firebase-config.js?v=20260606-2";

const signOutButton = document.querySelector("#sign-out-button");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const imageInput = document.querySelector("#image-input");
const fileName = document.querySelector("#file-name");
const chatMessages = document.querySelector("#chat-messages");
const chatStatus = document.querySelector("#chat-status");
const sendButton = document.querySelector("#send-button");

let currentUser = null;
let selectedImage = null;
const chatHistory = [];

function setStatus(message, isError = false) {
  chatStatus.textContent = message;
  chatStatus.classList.toggle("error", isError);
}

function addMessage(role, text, imageUrl = "") {
  const message = document.createElement("article");
  message.className = `chat-message ${role}`;

  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "";
    message.append(image);
  }

  if (text) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(paragraph);
  }

  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function resetUpload() {
  selectedImage = null;
  imageInput.value = "";
  fileName.textContent = "";
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("/");
    return;
  }

  currentUser = user;
});

signOutButton.addEventListener("click", async () => {
  await signOut(auth);
  window.location.replace("/");
});

imageInput.addEventListener("change", async () => {
  const file = imageInput.files?.[0];
  if (!file) {
    resetUpload();
    return;
  }

  if (!file.type.startsWith("image/")) {
    resetUpload();
    setStatus("Choose an image file.", true);
    return;
  }

  if (file.size > 4_000_000) {
    resetUpload();
    setStatus("Images must be under 4 MB.", true);
    return;
  }

  try {
    selectedImage = await fileToDataUrl(file);
    fileName.textContent = file.name;
    setStatus("");
  } catch {
    resetUpload();
    setStatus("Could not read that image.", true);
  }
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = chatInput.value.trim();
  if (!text && !selectedImage) {
    setStatus("Add a message or image first.", true);
    return;
  }

  if (!currentUser) {
    setStatus("Sign in again to chat.", true);
    return;
  }

  const content = [];
  if (text) {
    content.push({ type: "text", text });
  }
  if (selectedImage) {
    content.push({ type: "image_url", image_url: { url: selectedImage } });
  }

  const userImage = selectedImage;
  chatHistory.push({ role: "user", content });
  addMessage("user", text, userImage || "");

  chatInput.value = "";
  resetUpload();
  sendButton.disabled = true;
  setStatus("Thinking...");

  try {
    const token = await currentUser.getIdToken();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ messages: chatHistory })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The AI request failed.");
    }

    const reply = data.reply || "";
    chatHistory.push({ role: "assistant", content: reply });
    addMessage("assistant", reply);
    setStatus("");
  } catch (error) {
    chatHistory.pop();
    setStatus(error.message || "The AI request failed.", true);
  } finally {
    sendButton.disabled = false;
    chatInput.focus();
  }
});
