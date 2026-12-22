import { firebaseBackend } from "./cloud/firebase.js";
import { startSession } from "./pages/session.js";
import { installCard } from "./ui/install.js";

// On a phone's browser, how to add the app to the home screen
const install = installCard("Uniform Room");
if (install) document.body.prepend(install);

try {
  startSession(await firebaseBackend());
} catch (error) {
  console.warn(error);
  document.getElementById("message").textContent = "Could not connect. Check your connection and reload the page.";
}
