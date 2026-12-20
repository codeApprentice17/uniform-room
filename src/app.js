import { firebaseBackend } from "./cloud/firebase.js";
import { startSession } from "./pages/session.js";

try {
  startSession(await firebaseBackend());
} catch (error) {
  console.warn(error);
  document.getElementById("message").textContent = "Could not connect. Check your connection and reload the page.";
}
