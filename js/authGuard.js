import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/**
 * allowedRole = "donor" | "ngo" | "admin | "delivery""
 */
export function protectPage(allowedRole) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      // Not logged in
      window.location.href = "login.html";
      return;
    }

    // Fetch user role
    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (!userDoc.exists()) {
      window.location.href = "login.html";
      return;
    }

    const role = userDoc.data().role;

    // Role mismatch
    if (role !== allowedRole) {
      window.location.href = "login.html";
      return;
    }

  });
}
