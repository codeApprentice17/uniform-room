// Sign-in, the tabs, and passing the shared data to each view
import { currentLevel, DEFAULT_ROLLOVER } from "../data/levels.js";
import { canSignIn, isAdmin } from "../data/roles.js";
import { $ } from "../ui/dom.js";
import { createCadetsView } from "./cadets-view.js";
import { createHistoryView } from "./history-view.js";
import { createLogView } from "./log-view.js";
import { createRequirementsView } from "./requirements-view.js";
import { createReturnsView } from "./returns-view.js";
import { createStaffView } from "./staff-view.js";
import { createStockView } from "./stock-view.js";

const SIGN_IN_ERRORS = {
  "auth/invalid-credential": "Could not sign in. Check the email and password.",
  "auth/invalid-email": "That does not look like an email address.",
  "auth/network-request-failed": "No connection. Connect to the internet and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again."
};

const TABS = ["stock-tab", "log-tab", "cadets-tab", "history-tab", "requirements-tab", "returns-tab", "staff-tab"];

// backend is what firebaseBackend() returns
export function startSession(backend) {
  const say = (text) => ($("message").textContent = text);
  const stock = createStockView(backend, say);
  const log = createLogView(backend);
  const cadetsView = createCadetsView(backend);
  const history = createHistoryView(backend);
  const requirementsView = createRequirementsView(backend);
  const returnsView = createReturnsView(backend);
  const staffView = createStaffView(backend);

  // Cadets as saved, and the date their AS levels move up
  let savedCadets = [];
  let rollover = DEFAULT_ROLLOVER;

  // Every view is given cadets at the AS level they are at today
  function showCadets() {
    const today = new Date();
    const cadets = savedCadets.map((cadet) => ({ ...cadet, asLevel: currentLevel(cadet, rollover, today) }));
    log.setCadets(cadets);
    cadetsView.setCadets(cadets);
    history.setCadets(cadets);
    returnsView.setCadets(cadets);
  }

  // Hides what a role cannot use, and makes the forms read-only for staff
  function showRole(role) {
    const admin = isAdmin(role);
    document.body.classList.toggle("is-owner", role === "owner");
    document.body.classList.toggle("is-admin", admin);
    for (const form of document.querySelectorAll("form[data-admin]")) form.inert = !admin;
  }
  // A phone is for logging only, held either way up. The same test is in styles.css.
  const phone = window.matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 500px)");
  let tab = "stock-tab";
  let stopWatching = [];
  // Counts sign-in changes, so that a slow answer about an earlier account is ignored
  let turn = 0;

  function showTab() {
    const open = phone.matches ? "log-tab" : tab;
    for (const id of TABS) $(id).hidden = id !== open;
    for (const link of document.querySelectorAll("nav button")) {
      link.setAttribute("aria-current", link.dataset.tab === open ? "page" : "false");
    }
    if (open !== "log-tab") log.leave();
    if (open === "history-tab" && !$("app").hidden) history.open();
    if (open === "returns-tab" && !$("app").hidden) returnsView.open();
  }
  for (const link of document.querySelectorAll("nav button")) {
    link.addEventListener("click", () => {
      tab = link.dataset.tab;
      showTab();
    });
  }
  phone.addEventListener("change", showTab);

  const failed = (error) => {
    console.warn(error);
    say("Could not load the data. Check your connection and reload the page.");
  };

  function clear() {
    stopWatching.forEach((stop) => stop());
    stopWatching = [];
    stock.setSetUp(true);
    stock.setItems([]);
    log.reset();
    log.setItems([]);
    savedCadets = [];
    rollover = DEFAULT_ROLLOVER;
    showCadets();
    cadetsView.setItems([]);
    cadetsView.setRollover(rollover);
    requirementsView.setRollover(rollover);
    cadetsView.reset();
    history.setItems([]);
    history.reset();
    requirementsView.setItems([]);
    requirementsView.setRequirements([]);
    requirementsView.reset();
    cadetsView.setRequirements([]);
    cadetsView.setReturnRules([]);
    returnsView.setItems([]);
    returnsView.setRules([]);
    returnsView.reset();
    staffView.setStaff([]);
    staffView.reset();
    stock.closeEditor();
    showRole(null);
  }

  async function handleUser(user) {
    const asked = ++turn;
    clear();
    say("");
    tab = "stock-tab";
    showTab();
    $("login").hidden = Boolean(user);
    $("sign-out").hidden = !user;
    $("app").hidden = true;
    $("unapproved").hidden = true;
    if (!user) return;

    let role;
    try {
      role = await backend.staffRole(user.uid);
    } catch (error) {
      if (asked === turn) failed(error);
      return;
    }
    if (asked !== turn) return;
    if (!canSignIn(role)) {
      $("user-id").textContent = user.uid;
      $("unapproved").hidden = false;
      return;
    }
    $("app").hidden = false;
    showRole(role);
    staffView.setUser(user.uid);
    stopWatching = [
      backend.watchSetUp((value) => stock.setSetUp(value), failed),
      backend.watchItems((items) => {
        stock.setItems(items);
        log.setItems(items);
        cadetsView.setItems(items);
        history.setItems(items);
        requirementsView.setItems(items);
        returnsView.setItems(items);
      }, failed),
      backend.watchRequirements((requirements) => {
        requirementsView.setRequirements(requirements);
        cadetsView.setRequirements(requirements);
      }, failed),
      backend.watchReturnRules((rules) => {
        returnsView.setRules(rules);
        cadetsView.setReturnRules(rules);
      }, failed),
      backend.watchRollover((saved) => {
        rollover = saved ?? DEFAULT_ROLLOVER;
        cadetsView.setRollover(rollover);
        requirementsView.setRollover(rollover);
        showCadets();
      }, failed),
      backend.watchCadets((cadets) => {
        savedCadets = cadets;
        showCadets();
      }, failed),
      ...(role === "owner" ? [backend.watchStaff((staff) => staffView.setStaff(staff), failed)] : [])
    ];
  }

  $("login").addEventListener("submit", async (event) => {
    event.preventDefault();
    say("");
    try {
      await backend.signIn($("email").value, $("password").value);
      $("login").reset();
    } catch (error) {
      say(SIGN_IN_ERRORS[error?.code] ?? `Could not sign in. Try again shortly. (${error?.code})`);
    }
  });

  $("forgot").addEventListener("click", async () => {
    const email = $("email").value.trim();
    if (!email) return say("Enter your email above, then choose Forgot password?");
    try {
      await backend.resetPassword(email);
      // Worded the same whether or not there is an account
      say(`If there is an account for ${email}, we have emailed it a link to set a new password.`);
    } catch (error) {
      say(SIGN_IN_ERRORS[error?.code] ?? "Could not send the email. Try again shortly.");
    }
  });

  $("sign-out").addEventListener("click", () => backend.signOut());

  backend.onUser(handleUser);
}
