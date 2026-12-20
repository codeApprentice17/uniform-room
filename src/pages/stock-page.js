import { importWorkbook } from "../data/import.js";
import { filterStock, status } from "../data/stock.js";

const $ = (id) => document.getElementById(id);

const SIGN_IN_ERRORS = {
  "auth/invalid-credential": "Could not sign in. Check the email and password.",
  "auth/invalid-email": "That does not look like an email address.",
  "auth/network-request-failed": "No connection. Connect to the internet and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again."
};

// backend is what firebaseBackend() returns
export function startStockPage(backend) {
  let list = [];
  let setUp = true;
  let stopWatching = [];
  // Counts sign-in changes, so that a slow answer about an earlier account is ignored
  let turn = 0;

  function show() {
    const found = filterStock(list, {
      search: $("search").value,
      category: $("category").value,
      state: $("state").value
    });
    $("rows").replaceChildren(...found.map((item) => {
      const row = document.createElement("tr");
      for (const value of [item.code, item.name, item.category, item.onHand, item.unserviceable, status(item)]) {
        row.insertCell().textContent = value;
      }
      row.classList.toggle("needs-count", item.onHand < 0);
      return row;
    }));
    $("count").textContent = `${found.length} of ${list.length} items`;
  }

  function refresh() {
    $("setup").hidden = setUp;
    $("stock").hidden = list.length === 0;
    $("empty").hidden = list.length > 0 || !setUp;
    const chosen = $("category").value;
    const categories = [...new Set(list.map((item) => item.category))];
    $("category").replaceChildren(new Option("All categories", ""), ...categories.map((name) => new Option(name)));
    $("category").value = chosen;
    show();
  }

  const failed = (error) => {
    console.warn(error);
    $("message").textContent = "Could not load the stock. Check your connection and reload the page.";
  };

  async function handleUser(user) {
    const asked = ++turn;
    stopWatching.forEach((stop) => stop());
    stopWatching = [];
    list = [];
    setUp = true;
    refresh();
    $("message").textContent = "";
    $("login").hidden = Boolean(user);
    $("sign-out").hidden = !user;
    $("app").hidden = true;
    $("unapproved").hidden = true;
    if (!user) return;

    let approved;
    try {
      approved = await backend.isStaff(user.uid);
    } catch (error) {
      if (asked === turn) failed(error);
      return;
    }
    if (asked !== turn) return;
    if (!approved) {
      $("user-id").textContent = user.uid;
      $("unapproved").hidden = false;
      return;
    }
    $("app").hidden = false;
    stopWatching = [
      backend.watchSetUp((value) => {
        setUp = value;
        refresh();
      }, failed),
      backend.watchItems((items) => {
        list = items;
        refresh();
      }, failed)
    ];
  }

  $("login").addEventListener("submit", async (event) => {
    event.preventDefault();
    $("message").textContent = "";
    try {
      await backend.signIn($("email").value, $("password").value);
      $("login").reset();
    } catch (error) {
      $("message").textContent = SIGN_IN_ERRORS[error?.code] ?? `Could not sign in. Try again shortly. (${error?.code})`;
    }
  });

  $("forgot").addEventListener("click", async () => {
    const email = $("email").value.trim();
    if (!email) {
      $("message").textContent = "Enter your email above, then choose Forgot password?";
      return;
    }
    try {
      await backend.resetPassword(email);
      // Worded the same whether or not there is an account
      $("message").textContent = `If there is an account for ${email}, we have emailed it a link to set a new password.`;
    } catch (error) {
      $("message").textContent = SIGN_IN_ERRORS[error?.code] ?? "Could not send the email. Try again shortly.";
    }
  });

  $("sign-out").addEventListener("click", () => backend.signOut());

  $("file").addEventListener("change", async () => {
    const [file] = $("file").files;
    if (!file) return;
    $("message").textContent = "Reading the workbook…";
    try {
      const inventory = await importWorkbook(await file.arrayBuffer());
      if (!confirm(`Set up the shared stock with ${inventory.items.length} items? This can only be done once.`)) {
        $("message").textContent = "Import cancelled.";
        return;
      }
      $("message").textContent = "Saving. Keep this page open…";
      await backend.saveImport(inventory);
      $("message").textContent = `Imported ${inventory.items.length} items.` +
        (inventory.skipped ? ` Log rows left out for an unknown item, quantity or type: ${inventory.skipped}.` : "");
    } catch (error) {
      $("message").textContent = `Could not import: ${error.message}`;
    } finally {
      $("file").value = "";
    }
  });

  for (const id of ["search", "category", "state"]) $(id).addEventListener("input", show);
  // The next scan replaces the last one
  $("search").addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.target.select();
  });

  backend.onUser(handleUser);
}
