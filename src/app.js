import { firebaseBackend } from "./cloud/firebase.js";
import { startStockPage } from "./pages/stock-page.js";

try {
  startStockPage(await firebaseBackend());
} catch (error) {
  console.warn(error);
  document.getElementById("message").textContent = "Could not connect. Check your connection and reload the page.";
}
