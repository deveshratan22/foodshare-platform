import { auth, db } from "./firebase.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

const profilesList = document.getElementById("profilesList");
const roleFilter = document.getElementById("roleFilter");
const donorList = document.getElementById("donorList");
const reviewList = document.getElementById("reviewList");
const unreadMessages = document.getElementById("unreadMessages");
const readMessages = document.getElementById("readMessages");
const logoutBtn = document.getElementById("logoutBtn");

/* ================= AUTH ================= */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  loadProfiles();
  loadDonors();
  loadMessages();
});

/* ================= LOGOUT ================= */
logoutBtn.onclick = async () => {
  await signOut(auth);
  window.location.href = "login.html";
};

/* ================= PROFILES ================= */
async function loadProfiles(role = "all") {
  profilesList.innerHTML = "";

  let q = collection(db, "users");
  if (role !== "all") {
    q = query(q, where("role", "==", role));
  }

  const snap = await getDocs(q);

  snap.forEach(docu => {
    const d = docu.data();
      if (d.role === "admin") return; // skip admin

profilesList.innerHTML += `
  <div class="card role-${d.role}">
    <p><b>${d.name}</b></p>
    <p>ID: ${docu.id}</p>

    <p>
      <b>Role:</b>
      ${
        d.role === "donor" ? "Food Donor" :
        d.role === "ngo" ? "NGO / Volunteer" :
        d.role === "delivery" ? "Delivery Partner" :
        d.role
      }
    </p>

    ${
      d.role === "delivery" && d.createdByNgoName
        ? `<p><b>Works under NGO:</b> ${d.createdByNgoName}</p>`
        : ``
    }

    <p>${d.email}</p>

    <a href="profile.html?uid=${docu.id}">View Profile</a>
  </div>
`;

  });
}

roleFilter.onchange = () => {
  loadProfiles(roleFilter.value);
};

/* ================= DONOR REVIEWS ================= */
async function loadDonors() {
  donorList.innerHTML = "";
  const q = query(collection(db, "users"), where("role", "==", "donor"));
  const snap = await getDocs(q);

  snap.forEach(docu => {
    const d = docu.data();
    donorList.innerHTML += `
      <div class="card">
        <p><b>${d.name}</b></p>
        <p>${docu.id}</p>
<button id="reviewBtn-${docu.id}"
        onclick="toggleReviews('${docu.id}')">
        View Feedback
      </button>
      </div>
    `;
  });
}


let openReviewDonorId = null;

window.toggleReviews = async (donorId) => {
  const btn = document.getElementById(`reviewBtn-${donorId}`);


  if (openReviewDonorId === donorId) {
    reviewList.innerHTML = "";
    btn.innerText = "View Feedback";
    openReviewDonorId = null;
    return;
  }


  reviewList.innerHTML = "";


  document.querySelectorAll("button[id^='reviewBtn-']")
    .forEach(b => b.innerText = "View Feedback");


  btn.innerText = "Hide Feedback";
  openReviewDonorId = donorId;

  loadReviews(donorId);
};


window.loadReviews = async (donorId) => {
  reviewList.innerHTML = "<h3>Feedback</h3>";

  const q = query(
    collection(db, "donorReviews"),
    where("donorId", "==", donorId)
  );

  const snap = await getDocs(q);

  if (snap.empty) {
    reviewList.innerHTML += "<p>No feedback submitted yet</p>";
    return;
  }

  snap.forEach(docu => {
    const r = docu.data();
    const a = r.answers;
    reviewList.innerHTML += `
      <div class="card">
        <p>⭐ Stars: ${r.stars}/5</p>
        <p>🍱 Food Freshness: ${a.foodFreshness}</p>
        <p>📦 Quantity as Described: ${a.quantityAccuracy}</p>
        <p>🧼 Hygiene & Packing: ${a.hygiene}</p>
        <p>🙂 Donor Cooperation: ${a.donorCooperation}</p>
        <p>🚚 Pickup Experience: ${a.pickupExperience}</p>
        <p class="small">🕒 ${new Date(r.createdAt.seconds * 1000).toLocaleString()}</p>
      </div>
    `;
  });
};

/* ================= MESSAGES ================= */
async function loadMessages() {
  unreadMessages.innerHTML = "";
  readMessages.innerHTML = "";

  const snap = await getDocs(collection(db, "messages"));

  snap.forEach(docu => {
    const m = docu.data();

    const card = `
      <div class="card">
        <p><b>${m.name}</b> (${m.role})</p>
        <p>ID: ${m.userId}</p>
        <p>${m.message}</p>
        ${
          !m.isRead
            ? `<button onclick="markRead('${docu.id}')">Mark as Resolved</button>`
            : ""
        }
      </div>
    `;

    if (m.isRead) {
      readMessages.innerHTML += card;
    } else {
      unreadMessages.innerHTML += card;
    }
  });
}

window.markRead = async (id) => {
  await updateDoc(doc(db, "messages", id), {
    isRead: true
  });
  loadMessages();
};
