import { auth, db } from "./firebase.js";
import {showToast} from "./toast.js";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  serverTimestamp,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import {
  signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

const postFoodBtn = document.getElementById("postFoodBtn");
const logoutBtn = document.getElementById("logoutBtn");
const myPostsDiv = document.getElementById("myPosts");
const historyPostsDiv = document.getElementById("historyPosts");
const toggleHistoryBtn = document.getElementById("toggleHistoryBtn");
const historySection = document.getElementById("historySection");
const dashboardTitle = document.getElementById("dashboardTitle");
const viewProfileBtn = document.getElementById("viewProfileBtn");

/* ------------------ Location button function ---------------------- */
const useMyLocationBtn = document.getElementById("useMyLocation");

useMyLocationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("Location service is not supported on this device", "info");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      document.getElementById("location").value =
        `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
    },
    (err) => {
      showToast("Location access was denied. Please allow it to use this feature.", "error");
    }
  );
});

/* ---------------- POST FOOD ---------------- */
postFoodBtn.addEventListener("click", async () => {
  const foodType = document.getElementById("foodType").value;
  const quantity = Number(document.getElementById("quantity").value);
  const location = document.getElementById("location").value.trim();
  const pickupTime = document.getElementById("pickupTime").value;



  if (!foodType || !location || !pickupTime) {
    showToast("Please fill in all the required details", "warning");
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
  showToast("Please enter a valid number of people the food can serve", "warning");
  return;
}

  try {
    // Donor details fetch
    const donorRef = doc(db, "users", auth.currentUser.uid);
    const donorSnap = await getDoc(donorRef);

    if (!donorSnap.exists()) {
      showToast("We couldn’t fetch your profile details. Please try again.", "error");
      return; 
    }

    const donorData = donorSnap.data();

    // Post food with donor info
    await addDoc(collection(db, "foodPosts"), {
      donorId: auth.currentUser.uid,
      donorName: donorData.name,
      donorEmail: donorData.email,
      donorMobile: donorData.mobile,
      foodType,
      quantity,
      location,
      pickupTime,
      status: "posted",
      createdAt: serverTimestamp()
    });

    showToast("Thank you! Your food donation has been posted successfully.", "success");

    document.getElementById("foodType").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("location").value = "";
    document.getElementById("pickupTime").value = "";
  } catch (err) {
    console.error(err);
    showToast("Unable to post your donation. Please try again.", "error");
  }
});


/* ---------------- ACTIVE POSTS ---------------- */
function loadActivePosts() {
  const q = query(
    collection(db, "foodPosts"),
    where("donorId", "==", auth.currentUser.uid),
    where("status", "in", ["posted", "accepted", "picked"]),
    orderBy("createdAt", "desc")
  );

  onSnapshot(q, snapshot => {
    myPostsDiv.innerHTML = "";

    if (snapshot.empty) {
      myPostsDiv.innerHTML = "<p>You don’t have any active donations right now.</p>";
      return;
    }

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      myPostsDiv.innerHTML += renderPostCard(data);
    });
  });
}

/* ---------------- HISTORY POSTS ---------------- */
function loadHistoryPosts() {
  const q = query(
    collection(db, "foodPosts"),
    where("donorId", "==", auth.currentUser.uid),
    where("status", "==", "delivered"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(q, snapshot => {
    historyPostsDiv.innerHTML = "";

    if (snapshot.empty) {
      historyPostsDiv.innerHTML = "<p>No completed donations yet. Thank you for your support!</p>";
      return;
    }

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      historyPostsDiv.innerHTML += renderPostCard(data, true);
    });
  });
}

/* ---------------- CARD TEMPLATE ---------------- */
function renderPostCard(data, isHistory = false) {
  let statusText = "";
  let statusIcon = "";

  if (data.status === "posted") {
    statusText = "Waiting for an NGO to accept";
    statusIcon = "🕒";
  }

  if (data.status === "accepted") {
    statusText = `Accepted by ${data.ngoName || "an NGO"}`;
    statusIcon = "🤝";
  }

if (data.status === "picked") {
  statusText = `Accepted by ${data.ngoName} and picked up by ${data.deliveryBoy?.name || "delivery partner"}`;
  statusIcon = "🚚";
}


  if (data.status === "delivered") {
    statusText = `Your food donation has been successfully delivered to ${data.ngoName} by ${data.deliveryBoy.name}`;
    statusIcon = "✅";
  }

  return `
    <div class="post-card">
      <span class="status ${data.status}">
        ${statusIcon} ${statusText}
      </span>

      <p><strong>${data.foodType}</strong> — Serves ${data.quantity} people</p>

      <p class="small">📍 ${data.location}</p>
      <p class="small">⏰ ${data.pickupTime}</p>

      ${data.deliveryBoy ? `
        <p class="small">
          🚚 Delivery: ${data.deliveryBoy.name} (${data.deliveryBoy.phone})
        </p>` : ""}

      ${data.ngoId ? `
        <p class="small">
          🏢 <a href="profile.html?uid=${data.ngoId}">
          View NGO Profile</a>
        </p>` : ""}

      ${isHistory ? `<p class="small">📜 Kindly check history</p>` : ""}
    </div>
  `;
}

/* ---------------- HISTORY TOGGLE ---------------- */

toggleHistoryBtn.addEventListener("click", () => {
  const isHidden =
    window.getComputedStyle(historySection).display === "none";
    historySection.style.display = "none";
    toggleHistoryBtn.innerText = "View Donation History";


  if (isHidden) {
    historySection.style.display = "block";
    toggleHistoryBtn.innerText = "Hide Donation History";
  } else {
    historySection.style.display = "none";
    toggleHistoryBtn.innerText = "View Donation History";
  }
});


/* ---------------- LOGOUT ---------------- */
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

/* ---------------- INIT ---------------- */

auth.onAuthStateChanged(async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  // Donor details fetch
  const donorRef = doc(db, "users", user.uid);
  const donorSnap = await getDoc(donorRef);

  if (donorSnap.exists()) {
    const donorData = donorSnap.data();
    dashboardTitle.innerText = `👤 ${donorData.name} – Donor Dashboard`;

    viewProfileBtn.addEventListener("click", () => {
      window.location.href = `profile.html?uid=${user.uid}`;
    });
  }

  loadActivePosts();
  loadHistoryPosts();
});


const contactBtn = document.getElementById("contactBtn");

contactBtn.addEventListener("click", () => {
  window.location.href = "contact.html";
});

