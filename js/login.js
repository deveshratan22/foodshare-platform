import { auth, db } from "./firebase.js";
import { showToast } from "../js/toast.js";
import { signInWithEmailAndPassword } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import {
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";


const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const selectedRole = document.getElementById("role").value;

  if (!email || !password || !selectedRole) {
    showToast("Please fill in all the details to continue", "warning");
    return;
  }

  try {
    // Firebase Auth login
    const userCredential =
      await signInWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    // Fetch role from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (!userDoc.exists()) {
      showToast("We couldn’t find your account. Please try again.", "error");
      return;
    }

    const actualRole = userDoc.data().role;

    // Role check
    if (actualRole !== selectedRole) {
      showToast("The selected role doesn’t match your account", "warning");
      return;
    }


    await showToast("Login successful! Redirecting you now…", "success", 1500);

    // Redirect based on role
    if (actualRole === "donor") {
      window.location.href = "donor.html";
    } else if (actualRole === "ngo") {
      window.location.href = "ngo.html";
    } else if (actualRole === "delivery") {
      window.location.href = "delivery.html";
    } else if (actualRole === "admin") {
      window.location.href = "admin.html";
    } else {
      showToast("Your account is not registered with this role", "warning");
    }


  } catch (error) {
    showToast("Invalid email or password. Please try again.", "error");
  }
});


const forgotPasswordBtn = document.getElementById("forgotPassword");

forgotPasswordBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;

  if (!email) {
    showToast("Please enter your registered email address", "warning");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showToast("If an account exists with this email, a password reset link has been sent.", "success");
  } catch (error) {
    showToast("Unable to send reset email. Please try again later.", "error");
  }
});
