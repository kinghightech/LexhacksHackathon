import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  projectId: "lexhacks26",
  appId: "1:717206721107:web:bcae495c733d284deb6ca6",
  storageBucket: "lexhacks26.firebasestorage.app",
  apiKey: "AIzaSyDHxU0sHqTAW3feJEqYLgJUhkRPZba5Y_c",
  authDomain: "lexhacks26.firebaseapp.com",
  messagingSenderId: "717206721107",
  measurementId: "G-Z83CLZ5NVW"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
