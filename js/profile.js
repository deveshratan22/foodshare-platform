import { db } from "./firebase.js";
import {showToast} from "./toast.js";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";


const params = new URLSearchParams(window.location.search);
const uid = params.get("uid");

if (!uid) {
  showToast("Invalid profile", "error");

}


const userRef = doc(db, "users", uid);
const snap = await getDoc(userRef);

if (!snap.exists()) {
  showToast("User not found", "error");

} else {
  const data = snap.data();

  document.getElementById("name").innerText = data.name;
  document.getElementById("role").innerText =
  data.role === "donor" ? "Food Donor" :
  data.role === "ngo" ? "NGO / Volunteer" :
  data.role === "delivery" ? "Delivery Partner" :
  data.role.toUpperCase();


  document.getElementById("email").innerText = data.email;
  document.getElementById("phone").innerText = data.mobile || "N/A";

  if(data.role==="donor"){
document.getElementById("rating").innerHTML =
  `<b>Rating:</b> ${data.avgRating ? data.avgRating + " / 5" : "Not rated yet"}`;
  }

  // Delivery partner NGO info
if (data.role === "delivery" && data.createdByNgoName) {
  const ngoInfoEl = document.getElementById("ngoInfo");
  ngoInfoEl.innerHTML = `<b>Working with ${data.createdByNgoName} NGO<b>`;
  ngoInfoEl.style.display = "block";
}


  loadImpact(data.role, uid);
}


async function loadImpact(role, uid) {

    const safeRole = (role || "").trim().toLowerCase();
  const impactEl = document.getElementById("impact");
  if (!impactEl) return;

  if (safeRole === "delivery") {
    impactEl.innerText =
      `Keep up the great work! Your deliveries are making a difference.`;

    showMotivation("delivery", 0);
    return;
  }

  let q;

  if (role === "donor") {
    q = query(
      collection(db, "foodPosts"),
      where("donorId", "==", uid),
      where("status", "==", "delivered")
    );
  }

  if (role === "ngo") {
    q = query(
      collection(db, "foodPosts"),
      where("ngoId", "==", uid),
      where("status", "==", "delivered")
    );
  }

  if (!q) return;

  const snapshot = await getDocs(q);

  let totalPersons = 0;

  snapshot.forEach(docSnap => {
    const post = docSnap.data();
    totalPersons += Number(post.quantity || 0);
  });


  // Impact text
  if (safeRole === "donor") {
    impactEl.innerText =
      `👥 Helped feed ${totalPersons} people`;
  } else if (safeRole === "ngo") {
    impactEl.innerText =
      `👥 Served meals to ${totalPersons} people`;
  }

    

      showMotivation(safeRole, totalPersons);
}


function showMotivation(role, total) {
  let message = "";

  if (role === "donor") {
    if (total >= 500) {
      message = "Food Hero! You are changing hundreds of lives.";
    } else if (total >= 200) {
      message = "Amazing generosity. Your contributions truly matter.";
    } else if (total >= 100) {
      message = "Great work! Your kindness is creating real impact.";
    } else if (total >= 50) {
      message = "Every meal matters. Thank you for sharing.";
    } else {
      message = "Thank you for starting this beautiful journey with FoodShare.";
    }
  }

  if (role === "ngo") {
    if (total >= 2000) {
      message = "National-level impact. You are a pillar of food security.";
    } else if (total >= 1000) {
      message = "Massive reach. Communities are stronger because of you.";
    } else if (total >= 500) {
      message = "Strong impact. Together, we fight hunger.";
    } else if (total >= 200) {
      message = "Growing impact. Keep up the great work.";
    } else {
      message = "A meaningful start toward ending hunger.";
    }
  }

  if (role === "delivery") {
  message = "Your timely deliveries are helping meals reach those in need.";
}

if (!message) {
  message = "✨ Thank you for being part of this mission.";
}



  document.getElementById("motivation").innerText = message;
}

