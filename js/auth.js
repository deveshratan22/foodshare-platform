import { auth, db } from "./firebase.js";
import { showToast } from "../js/toast.js";
import { createUserWithEmailAndPassword } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, setDoc } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const signupBtn = document.getElementById("signupBtn");

signupBtn.addEventListener("click", async () => {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const mobile = document.getElementById("mobile").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;


  if (!name || !email || !mobile || !password || !role) {
  showToast("Please fill in all the required details", "warning");
  return;
}
// Mobile validation
const isValidMobile = /^[6-9]\d{9}$/.test(mobile);

if (!isValidMobile) {
  showToast(
    "Please enter a valid 10-digit Indian mobile number",
    "error"
  );
  return;
}


const strength = checkPasswordStrength(password);

if (strength.isWeak) {
  showToast(
    "Password is too weak. Use at least 8 characters with uppercase, lowercase, number, and special symbol.",
    "error"
  );
  return;
}

if (strength.isMedium) {
  showToast(
    "Password strength is medium. Please improve it for better security.",
    "warning"
  );
  return;
}

  try {
    // Create user
    const userCredential =
      await createUserWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    // Save extra data in Firestore
    await setDoc(doc(db, "users", user.uid), {
      name: name,
      email: email,
      mobile: mobile,
      role: role
    });


    await showToast("Account created successfully. Redirecting you now…", "success");


    // Redirect based on role
    if (role === "donor") {
      window.location.href = "donor.html";
    } else {
      window.location.href = "ngo.html";
    }

  } catch (error) {
    showToast("Unable to create account. Please try again.", "error");

  }
});


function checkPasswordStrength(password) {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[@$!%*?&]/.test(password);
  const isLongEnough = password.length >= 8;

  let score = 0;
  if (hasUpper) score++;
  if (hasLower) score++;
  if (hasNumber) score++;
  if (hasSpecial) score++;
  if (isLongEnough) score++;

  return {
    score,
    isStrong: score >= 4,
    isMedium: score === 3,
    isWeak: score <= 2
  };
}



