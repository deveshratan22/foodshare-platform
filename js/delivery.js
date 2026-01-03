import { auth, db } from "./firebase.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// ---------------- DOM ----------------
const pickupList = document.getElementById("pickupList");
const logoutBtn = document.getElementById("logoutBtn");
const dashboardTitle = document.getElementById("dashboardTitle");
const dashboardPara = document.getElementById("dashboardPara");




// ---------------- AUTH CHECK ----------------
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

   const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  

    if (userSnap.exists()) {
    const userData = userSnap.data();
dashboardTitle.innerText = `${userData.name} – Delivery Partner Dashboard`;

 dashboardPara.innerHTML = `Working with: ${userData.createdByNgoName}`;

  }

  
  loadPickups(user.uid);
});



// ---------------- LOAD PICKUPS ----------------
async function loadPickups(deliveryBoyId) {
  pickupList.innerHTML = "";

  const q = query(
    collection(db, "foodPosts"),
    where("deliveryBoyId", "==", deliveryBoyId),
    where("status", "in", ["accepted", "picked"])
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    pickupList.innerHTML = `
      <p>No pickups assigned right now.</p>
      <p>Please check back shortly.</p>
    `;
    return;
  }

  snapshot.forEach(docSnap => {
    const food = docSnap.data();

    const isPicked = food.status === "picked";

    const card = document.createElement("div");
    card.className = "food-card";


card.innerHTML = `
  <h4>${food.foodType}</h4>

  <p><strong>Quantity:</strong> Serves ${food.quantity} people</p>
  <p><strong>Pickup Location:</strong> ${food.location}</p>
  <p><strong>Pickup Time:</strong> ${food.pickupTime}</p>

  <p><strong>Donor:</strong> ${food.donorName}</p>
  <p><strong>Contact Donor:</strong> ${food.donorMobile}</p>

  <button 
    ${isPicked ? "disabled" : ""}
    onclick="markPicked('${docSnap.id}')">
    Mark as Picked
  </button>

  <button 
    ${!isPicked ? "disabled" : ""}
    onclick="markDelivered('${docSnap.id}', '${food.donorId}')">
    Mark as Delivered
  </button>
`;


    pickupList.appendChild(card);
  });
}

// ---------------- PICKED ----------------
window.markPicked = async (postId) => {
  await updateDoc(doc(db, "foodPosts", postId), {
    status: "picked",
    pickedAt: serverTimestamp()
  });

  loadPickups(auth.currentUser.uid);
};

// ---------------- DELIVERED ----------------
window.markDelivered = async (postId, donorId) => {
  await updateDoc(doc(db, "foodPosts", postId), {
    status: "delivered",
    deliveredAt: serverTimestamp()
  });

  // Review page
  window.location.href = `review.html?donorId=${donorId}&postId=${postId}`;
};

// ---------------- LOGOUT ----------------
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});





const contactBtn = document.getElementById("contactBtn");

contactBtn.addEventListener("click", () => {
  window.location.href = "contact.html";
});

