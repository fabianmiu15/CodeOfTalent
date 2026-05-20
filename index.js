const DEFAULT_DESCRIPTION =
  "We are challenging you to solve 8 missions related to leadership skills. It's simple!";
const STORAGE_KEY = "codeOfTalentAuthState";
const SESSION_KEY = "codeOfTalentCurrentUserId";
const API_BASE_URL = "http://localhost:3001";
const DEFAULT_AVATAR = "default_avatar.png";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEFAULT_PROGRAMS = [
  {
    title: "Drive Sales Performance",
    description: DEFAULT_DESCRIPTION,
  },
  {
    title: "Drive Sales Performance",
    description: DEFAULT_DESCRIPTION,
  },
];

const DEFAULT_PARTICIPANTS = [
  {
    name: "Bernd Pfefferberg",
    initials: "BP",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Invited",
  },
  {
    name: "Gaspar Antunes",
    initials: "GA",
    email: "user.test@codeoftalent.com",
    status: "Inactive",
    invited: "Not invited",
  },
  {
    name: "Gaspar Antunes",
    initials: "GA",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Jarrett Cawsey",
    initials: "JG",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Karlien Nijhuis",
    initials: "KN",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Mo Chun",
    initials: "MC",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Shirai Subaru",
    initials: "SS",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Mo Chun",
    initials: "MC",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Shirai Subaru",
    initials: "SS",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
  {
    name: "Shirai Subaru",
    initials: "SS",
    email: "user.test@codeoftalent.com",
    status: "Active",
    invited: "Not invited",
  },
];

const pageButtons = document.querySelectorAll("[data-page-target]");
const pages = document.querySelectorAll("[data-page]");
const authModeButtons = document.querySelectorAll("[data-auth-mode]");
const loginScreen = document.querySelector("#loginScreen");
const appShell = document.querySelector("#appShell");
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const loginUsernameInput = document.querySelector("#loginUsername");
const loginPasswordInput = document.querySelector("#loginPassword");
const loginMessage = document.querySelector("#loginMessage");
const registerFullNameInput = document.querySelector("#registerFullName");
const registerUsernameInput = document.querySelector("#registerUsername");
const registerEmailInput = document.querySelector("#registerEmail");
const registerPasswordInput = document.querySelector("#registerPassword");
const registerConfirmPasswordInput = document.querySelector("#registerConfirmPassword");
const registerMessage = document.querySelector("#registerMessage");
const forgotPassword = document.querySelector("#forgotPassword");
const currentUserName = document.querySelector("#currentUserName");
const userAvatar = document.querySelector("#userAvatar");
const profileTrigger = document.querySelector("#profileTrigger");
const accountMenu = document.querySelector("#accountMenu");
const accountDropdown = document.querySelector("#accountDropdown");
const accountProfileBtn = document.querySelector("#accountProfileBtn");
const accountLogoutBtn = document.querySelector("#accountLogoutBtn");
const homeUserName = document.querySelector("#homeUserName");
const homeProgramCount = document.querySelector("#homeProgramCount");
const homeParticipantCount = document.querySelector("#homeParticipantCount");
const programGrid = document.querySelector("#programGrid");
const programCardTemplate = document.querySelector("#programCardTemplate");
const participantsBody = document.querySelector("#participantsBody");
const participantRowTemplate = document.querySelector("#participantRowTemplate");
const programModal = document.querySelector("#programModal");
const participantModal = document.querySelector("#participantModal");
const programForm = document.querySelector("#programForm");
const participantForm = document.querySelector("#participantForm");
const programModalTitle = document.querySelector("#programModalTitle");
const programNameInput = document.querySelector("#programName");
const programDescriptionInput = document.querySelector("#programDescription");
const descriptionCounter = document.querySelector("#descriptionCounter");
const participantNameInput = document.querySelector("#participantName");
const participantEmailInput = document.querySelector("#participantEmail");
const profileForm = document.querySelector("#profileForm");
const profileAvatarPreview = document.querySelector("#profileAvatarPreview");
const profileAvatarUpload = document.querySelector("#profileAvatarUpload");
const profileFullNameInput = document.querySelector("#profileFullName");
const profileUsernameInput = document.querySelector("#profileUsername");
const profileEmailInput = document.querySelector("#profileEmail");
const profilePasswordInput = document.querySelector("#profilePassword");
const profileProgramCount = document.querySelector("#profileProgramCount");
const profileParticipantCount = document.querySelector("#profileParticipantCount");
const profileCreatedAt = document.querySelector("#profileCreatedAt");
const profileMessage = document.querySelector("#profileMessage");
const detailProgramTitle = document.querySelector("#detailProgramTitle");
const detailProgramDescription = document.querySelector("#detailProgramDescription");
const detailEditProgramBtn = document.querySelector("#detailEditProgramBtn");
const detailDeleteProgramBtn = document.querySelector("#detailDeleteProgramBtn");

let appState = loadAppState();
let currentUser = null;
let editingProgramIndex = null;
let selectedProgramIndex = null;
let isJsonServerAvailable = false;
let storeReadyPromise = null;

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    setMessage(profileMessage || loginMessage, "Local storage is full or unavailable.");
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    return;
  }
}

function loadAppState() {
  const fallbackState = { users: [] };
  const rawState = storageGet(STORAGE_KEY);

  if (!rawState) {
    return fallbackState;
  }

  try {
    const parsedState = JSON.parse(rawState);
    return Array.isArray(parsedState.users) ? parsedState : fallbackState;
  } catch (error) {
    return fallbackState;
  }
}

function saveAppState() {
  storageSet(STORAGE_KEY, JSON.stringify(appState));
}

async function requestJson(path, options = {}) {
  const { timeoutMs, ...fetchOptions } = options;
  const controller = new AbortController();
  const requestTimeout = timeoutMs ?? (fetchOptions.method ? 5000 : 700);
  const timeoutId = setTimeout(() => controller.abort(), requestTimeout);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(fetchOptions.headers || {}),
      },
      ...fetchOptions,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response.status === 204 ? null : response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

async function hydrateStore() {
  try {
    const users = await requestJson("/users");
    appState = { users: Array.isArray(users) ? users : [] };
    isJsonServerAvailable = true;
  } catch (error) {
    appState = loadAppState();
    isJsonServerAvailable = false;
  }
}

async function saveUserRecord(user) {
  const userIndex = appState.users.findIndex((storedUser) => storedUser.id === user.id);
  const userExists = userIndex !== -1;

  if (userExists) {
    appState.users[userIndex] = user;
  } else {
    appState.users.push(user);
  }

  if (isJsonServerAvailable) {
    await requestJson(userExists ? `/users/${encodeURIComponent(user.id)}` : "/users", {
      method: userExists ? "PUT" : "POST",
      body: JSON.stringify(user),
    });
    return;
  }

  saveAppState();
}

function setSession(userId) {
  storageSet(SESSION_KEY, userId);
}

function clearSession() {
  storageRemove(SESSION_KEY);
}

function makeUserId() {
  return `user-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalize(value) {
  return value.trim().toLowerCase();
}

function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim());
}

function findUserByLogin(identifier) {
  const login = normalize(identifier);
  return appState.users.find((user) => normalize(user.username) === login || normalize(user.email) === login);
}

function isUsernameTaken(username, ignoredUserId) {
  const normalizedUsername = normalize(username);
  return appState.users.some((user) => user.id !== ignoredUserId && normalize(user.username) === normalizedUsername);
}

function isEmailTaken(email, ignoredUserId) {
  const normalizedEmail = normalize(email);
  return appState.users.some((user) => user.id !== ignoredUserId && normalize(user.email) === normalizedEmail);
}

function setMessage(element, text, isSuccess = false) {
  if (!element) {
    return;
  }

  element.textContent = text;
  element.classList.toggle("is-success", isSuccess);
}

function clearMessages() {
  [loginMessage, registerMessage, profileMessage].forEach((element) => setMessage(element, ""));
}

function switchAuthMode(mode) {
  const isRegister = mode === "register";
  loginForm.hidden = isRegister;
  registerForm.hidden = !isRegister;
  clearMessages();

  if (isRegister) {
    registerFullNameInput.focus();
  } else {
    loginUsernameInput.focus();
  }
}

function createUser({ fullName, username, email, password }) {
  return {
    id: makeUserId(),
    fullName,
    username,
    email,
    password,
    avatar: DEFAULT_AVATAR,
    programs: cloneData(DEFAULT_PROGRAMS),
    participants: cloneData(DEFAULT_PARTICIPANTS),
    createdAt: new Date().toISOString(),
  };
}

async function saveCurrentUser() {
  if (!currentUser) {
    return;
  }

  await saveUserRecord(currentUser);
}

function showApplication(user) {
  currentUser = user;
  currentUser.programs = Array.isArray(currentUser.programs) ? currentUser.programs : cloneData(DEFAULT_PROGRAMS);
  currentUser.participants = Array.isArray(currentUser.participants)
    ? currentUser.participants
    : cloneData(DEFAULT_PARTICIPANTS);
  loginScreen.hidden = true;
  appShell.hidden = false;
  setSession(currentUser.id);
  updateUserChrome();
  renderHome();
  renderPrograms();
  renderParticipants();
  populateProfile();
  setActivePage("programs");
}

function showLoginScreen() {
  currentUser = null;
  appShell.hidden = true;
  loginScreen.hidden = false;
  clearSession();
  closeProgramModal();
  closeParticipantModal();
  closeAllParticipantMenus();
  switchAuthMode("login");
  loginUsernameInput.value = "";
  loginPasswordInput.value = "";
}

function logout() {
  clearSession();
  showLoginScreen();
}

function updateUserChrome() {
  const avatar = currentUser.avatar || DEFAULT_AVATAR;
  currentUserName.textContent = currentUser.fullName;
  userAvatar.src = avatar;
  userAvatar.alt = `${currentUser.fullName} profile photo`;
}

function toggleAccountDropdown(forceOpen) {
  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : accountDropdown.hidden;
  accountDropdown.hidden = !shouldOpen;
  profileTrigger.setAttribute("aria-expanded", String(shouldOpen));
}

function renderHome() {
  homeUserName.textContent = currentUser.fullName;
  homeProgramCount.textContent = String(currentUser.programs.length);
  homeParticipantCount.textContent = String(currentUser.participants.length);
}

function setActivePage(pageName) {
  const activeNavTarget = pageName === "programDetail" ? "programs" : pageName;

  pageButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.pageTarget === activeNavTarget);
  });

  pages.forEach((page) => {
    page.classList.toggle("is-active", page.dataset.page === pageName);
  });

  if (pageName === "profile") {
    populateProfile();
  }

  if (pageName === "programDetail") {
    renderProgramDetail();
  }
}

function renderPrograms() {
  programGrid.textContent = "";

  currentUser.programs.forEach((program, index) => {
    const card = programCardTemplate.content.firstElementChild.cloneNode(true);
    card.dataset.programIndex = String(index);
    card.querySelector("h2").textContent = program.title;
    card.querySelector("p").textContent = program.description || DEFAULT_DESCRIPTION;
    programGrid.append(card);
  });
}

function renderProgramDetail() {
  const program = currentUser.programs[selectedProgramIndex];

  if (!program) {
    selectedProgramIndex = null;
    setActivePage("programs");
    return;
  }

  detailProgramTitle.textContent = program.title;
  detailProgramDescription.textContent = program.description || DEFAULT_DESCRIPTION;
}

function renderParticipants() {
  participantsBody.textContent = "";

  currentUser.participants.forEach((participant, index) => {
    const row = participantRowTemplate.content.firstElementChild.cloneNode(true);
    const statusPill = row.querySelector(".status-pill");
    const invitePill = row.querySelector(".invite-pill");

    row.dataset.index = String(index);
    row.querySelector(".initials").textContent = participant.initials;
    row.querySelector(".participant-name").textContent = participant.name;
    row.querySelector(".participant-email").textContent = participant.email;

    statusPill.textContent = participant.status;
    statusPill.classList.toggle("status-active", participant.status === "Active");
    statusPill.classList.toggle("status-inactive", participant.status !== "Active");

    invitePill.textContent = participant.invited;
    invitePill.classList.toggle("is-invited", participant.invited === "Invited");

    participantsBody.append(row);
  });
}

function populateProfile() {
  if (!currentUser) {
    return;
  }

  profileAvatarPreview.src = currentUser.avatar || DEFAULT_AVATAR;
  profileAvatarPreview.alt = `${currentUser.fullName} profile photo`;
  profileFullNameInput.value = currentUser.fullName;
  profileUsernameInput.value = currentUser.username;
  profileEmailInput.value = currentUser.email;
  profilePasswordInput.value = "";
  profileProgramCount.textContent = String(currentUser.programs.length);
  profileParticipantCount.textContent = String(currentUser.participants.length);
  profileCreatedAt.textContent = new Date(currentUser.createdAt).toLocaleDateString("en-GB");
}

function refreshCurrentUserViews() {
  updateUserChrome();
  renderHome();
  renderPrograms();
  renderParticipants();
  populateProfile();
}

function openProgramModal(programIndex = null) {
  editingProgramIndex = Number.isInteger(programIndex) ? programIndex : null;
  programForm.reset();
  programModalTitle.textContent = editingProgramIndex === null ? "Add a new program" : "Edit program";

  if (editingProgramIndex !== null) {
    const program = currentUser.programs[editingProgramIndex];
    programNameInput.value = program?.title || "";
    programDescriptionInput.value = program?.description || "";
  }

  updateDescriptionCounter();
  programModal.hidden = false;
  programNameInput.focus();
}

function closeProgramModal() {
  programModal.hidden = true;
  editingProgramIndex = null;
}

function openProgramDetail(programIndex) {
  selectedProgramIndex = programIndex;
  setActivePage("programDetail");
}

async function deleteProgram(programIndex) {
  const program = currentUser.programs[programIndex];

  if (!program || !confirm(`Delete "${program.title}"?`)) {
    return;
  }

  currentUser.programs.splice(programIndex, 1);
  await saveCurrentUser();
  renderPrograms();
  renderHome();
  populateProfile();

  if (selectedProgramIndex === programIndex) {
    selectedProgramIndex = null;
    setActivePage("programs");
    return;
  }

  if (selectedProgramIndex > programIndex) {
    selectedProgramIndex -= 1;
  }

  if (selectedProgramIndex !== null) {
    renderProgramDetail();
  }
}

function openParticipantModal() {
  participantForm.reset();
  participantModal.hidden = false;
  participantNameInput.focus();
}

function closeParticipantModal() {
  participantModal.hidden = true;
}

function updateDescriptionCounter() {
  const remaining = programDescriptionInput.maxLength - programDescriptionInput.value.length;
  descriptionCounter.textContent = String(remaining);
}

function initialsFromName(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "NA";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function closeAllParticipantMenus() {
  document.querySelectorAll(".more-btn.is-open").forEach((button) => {
    button.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
  });

  document.querySelectorAll(".menu-popover").forEach((menu) => {
    menu.hidden = true;
  });
}

async function handleRegister(event) {
  event.preventDefault();
  await storeReadyPromise;

  const fullName = registerFullNameInput.value.trim();
  const username = registerUsernameInput.value.trim();
  const email = registerEmailInput.value.trim();
  const password = registerPasswordInput.value;
  const confirmPassword = registerConfirmPasswordInput.value;

  if (!fullName || !username || !email || !password) {
    setMessage(registerMessage, "Please complete all account fields.");
    return;
  }

  if (username.length < 3) {
    setMessage(registerMessage, "Username must have at least 3 characters.");
    return;
  }

  if (password.length < 4) {
    setMessage(registerMessage, "Password must have at least 4 characters.");
    return;
  }

  if (password !== confirmPassword) {
    setMessage(registerMessage, "Passwords do not match.");
    return;
  }

  if (!isValidEmail(email)) {
    setMessage(registerMessage, "Please enter a valid e-mail address.");
    return;
  }

  if (isUsernameTaken(username)) {
    setMessage(registerMessage, "This username is already used.");
    return;
  }

  if (isEmailTaken(email)) {
    setMessage(registerMessage, "This e-mail is already used.");
    return;
  }

  const newUser = createUser({ fullName, username, email, password });
  await saveUserRecord(newUser);
  registerForm.reset();
  showApplication(newUser);
}

async function handleLogin(event) {
  event.preventDefault();

  const identifier = loginUsernameInput.value.trim();
  const password = loginPasswordInput.value;

  if (!identifier || !password) {
    setMessage(loginMessage, "Please enter both username/e-mail and password.");
    if (!identifier) {
      loginUsernameInput.focus();
    } else {
      loginPasswordInput.focus();
    }
    return;
  }

  await storeReadyPromise;

  const user = findUserByLogin(identifier);

  if (!user || user.password !== password) {
    setMessage(loginMessage, "Invalid username/e-mail or password.");
    loginPasswordInput.value = "";
    loginPasswordInput.focus();
    return;
  }

  loginForm.reset();
  showApplication(user);
}

async function handleProfileSave(event) {
  event.preventDefault();

  const fullName = profileFullNameInput.value.trim();
  const username = profileUsernameInput.value.trim();
  const email = profileEmailInput.value.trim();
  const newPassword = profilePasswordInput.value;

  if (!fullName || !username || !email) {
    setMessage(profileMessage, "Please complete your profile fields.");
    return;
  }

  if (username.length < 3) {
    setMessage(profileMessage, "Username must have at least 3 characters.");
    return;
  }

  if (newPassword && newPassword.length < 4) {
    setMessage(profileMessage, "New password must have at least 4 characters.");
    return;
  }

  if (!isValidEmail(email)) {
    setMessage(profileMessage, "Please enter a valid e-mail address.");
    return;
  }

  if (isUsernameTaken(username, currentUser.id)) {
    setMessage(profileMessage, "This username is already used.");
    return;
  }

  if (isEmailTaken(email, currentUser.id)) {
    setMessage(profileMessage, "This e-mail is already used.");
    return;
  }

  currentUser.fullName = fullName;
  currentUser.username = username;
  currentUser.email = email;

  if (newPassword) {
    currentUser.password = newPassword;
  }

  await saveCurrentUser();
  refreshCurrentUserViews();
  setMessage(profileMessage, "Profile saved.", true);
}

function handleAvatarUpload(input) {
  const [file] = input.files;

  if (!file || !file.type.startsWith("image/")) {
    return;
  }

  const reader = new FileReader();

  reader.addEventListener("load", async () => {
    currentUser.avatar = reader.result;
    await saveCurrentUser();
    updateUserChrome();
    populateProfile();
  });

  reader.readAsDataURL(file);
}

pageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActivePage(button.dataset.pageTarget);
  });
});

authModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchAuthMode(button.dataset.authMode);
  });
});

loginForm.addEventListener("submit", handleLogin);
registerForm.addEventListener("submit", handleRegister);
profileForm.addEventListener("submit", handleProfileSave);
profileTrigger.addEventListener("click", (event) => {
  event.stopPropagation();
  toggleAccountDropdown();
});
accountProfileBtn.addEventListener("click", () => {
  toggleAccountDropdown(false);
  setActivePage("profile");
});
accountLogoutBtn.addEventListener("click", () => {
  toggleAccountDropdown(false);
  logout();
});

forgotPassword.addEventListener("click", (event) => {
  event.preventDefault();
  setMessage(loginMessage, "Create a new local account or update the password from Profile after login.");
});

profileAvatarUpload.addEventListener("change", () => handleAvatarUpload(profileAvatarUpload));
participantEmailInput.addEventListener("input", () => {
  participantEmailInput.setCustomValidity("");
});

document.querySelector("[data-open-program-modal]").addEventListener("click", () => openProgramModal());
document.querySelector("[data-close-modal]").addEventListener("click", closeProgramModal);
document.querySelector("[data-close-participant-modal]").addEventListener("click", closeParticipantModal);
document.querySelector("#addParticipantBtn").addEventListener("click", openParticipantModal);
detailEditProgramBtn.addEventListener("click", () => {
  if (selectedProgramIndex !== null) {
    openProgramModal(selectedProgramIndex);
  }
});
detailDeleteProgramBtn.addEventListener("click", async () => {
  if (selectedProgramIndex !== null) {
    await deleteProgram(selectedProgramIndex);
  }
});

programGrid.addEventListener("click", async (event) => {
  const card = event.target.closest(".program-card");

  if (!card) {
    return;
  }

  const programIndex = Number(card.dataset.programIndex);

  if (event.target.closest(".open-program-btn")) {
    openProgramDetail(programIndex);
    return;
  }

  if (event.target.closest(".edit-program-btn")) {
    openProgramModal(programIndex);
    return;
  }

  if (event.target.closest(".delete-program-btn")) {
    await deleteProgram(programIndex);
  }
});

programModal.addEventListener("click", (event) => {
  if (event.target === programModal) {
    closeProgramModal();
  }
});

participantModal.addEventListener("click", (event) => {
  if (event.target === participantModal) {
    closeParticipantModal();
  }
});

programDescriptionInput.addEventListener("input", updateDescriptionCounter);

programForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = programNameInput.value.trim() || "New Sales Training";
  const description = programDescriptionInput.value.trim() || DEFAULT_DESCRIPTION;

  if (editingProgramIndex === null) {
    currentUser.programs.push({ title, description });
  } else {
    currentUser.programs[editingProgramIndex] = { title, description };
  }

  await saveCurrentUser();
  renderPrograms();
  renderHome();
  populateProfile();

  if (selectedProgramIndex !== null) {
    renderProgramDetail();
  }

  closeProgramModal();
});

participantForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = participantNameInput.value.trim() || "New Participant";
  const email = participantEmailInput.value.trim() || "user.test@codeoftalent.com";

  if (!isValidEmail(email)) {
    participantEmailInput.setCustomValidity("Please enter a valid e-mail address.");
    participantEmailInput.reportValidity();
    participantEmailInput.focus();
    return;
  }

  currentUser.participants.push({
    name,
    initials: initialsFromName(name),
    email,
    status: "Active",
    invited: "Not invited",
  });

  await saveCurrentUser();
  renderParticipants();
  renderHome();
  populateProfile();
  closeParticipantModal();
});

participantsBody.addEventListener("click", async (event) => {
  const moreButton = event.target.closest(".more-btn");
  const removeButton = event.target.closest(".menu-popover button");

  if (moreButton) {
    const menu = moreButton.nextElementSibling;
    const shouldOpen = menu.hidden;
    closeAllParticipantMenus();
    menu.hidden = !shouldOpen;
    moreButton.classList.toggle("is-open", shouldOpen);
    moreButton.setAttribute("aria-expanded", String(shouldOpen));
    return;
  }

  if (removeButton) {
    const row = removeButton.closest("tr");
    const rowIndex = Number(row.dataset.index);
    currentUser.participants.splice(rowIndex, 1);
    await saveCurrentUser();
    renderParticipants();
    renderHome();
    populateProfile();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".row-menu")) {
    closeAllParticipantMenus();
  }

  if (!event.target.closest("#accountMenu")) {
    toggleAccountDropdown(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  closeProgramModal();
  closeParticipantModal();
  closeAllParticipantMenus();
  toggleAccountDropdown(false);
});

async function initializeApp() {
  appShell.hidden = true;
  loginScreen.hidden = false;
  clearSession();
  switchAuthMode("login");
  storeReadyPromise = hydrateStore();
  await storeReadyPromise;
}

initializeApp();
