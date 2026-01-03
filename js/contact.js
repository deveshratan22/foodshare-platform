import { auth, db } from "./firebase.js";
import {showToast} from "./toast.js";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const userInfo = document.getElementById("userInfo");
const messageBox = document.getElementById("messageBox");
const sendBtn = document.getElementById("sendBtn");

let currentUserData = null;


auth.onAuthStateChanged(async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const snap = await getDoc(doc(db, "users", user.uid));

  if (!snap.exists()) {
    showToast("We couldn’t load your profile details. Please try again.", "error");
    
    return;
  }

  currentUserData = snap.data();

const roleLabel =
  currentUserData.role === "donor" ? "Food Donor" :
  currentUserData.role === "ngo" ? "NGO / Volunteer" :
  currentUserData.role === "delivery" ? "Delivery Partner" :
  currentUserData.role;

userInfo.innerText = `Logged in as: ${currentUserData.name} (${roleLabel})`;

});

// Send message
sendBtn.addEventListener("click", async () => {
  const message = messageBox.value.trim();

  if (!message) {
    showToast("Please enter your message before sending", "warning");
    return;
  }

  try {
    await addDoc(collection(db, "messages"), {
      userId: auth.currentUser.uid,
      name: currentUserData.name,
      role: currentUserData.role,
      message: message,
      createdAt: serverTimestamp()
    });

    showToast("Your message has been sent successfully. We’ll get back to you soon.", "success");
    messageBox.value = "";

  } catch (err) {
    console.error(err);
    showToast("Unable to send your message. Please try again later.", "error");
  }
});
