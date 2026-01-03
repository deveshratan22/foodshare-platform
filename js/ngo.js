import { auth, db } from "./firebase.js";
import { secondaryAuth } from "./firebase.js";
import {showToast} from "./toast.js"
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
  getDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import {
  signOut,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// ---------------- DOM ELEMENTS ----------------
const foodList = document.getElementById("foodList");
const historyList = document.getElementById("historyList");
const historySection = document.getElementById("historySection");
const historyBtn = document.getElementById("historyBtn");
const logoutBtn = document.getElementById("logoutBtn");

const addDeliveryBtn = document.getElementById("addDeliveryBtn");
const boysList = document.getElementById("boysList");
const dashboardTitle = document.getElementById("dashboardTitle");
const viewProfileBtn = document.getElementById("viewProfileBtn");

let ngoName = "";



// ---------------- AUTH CHECK ----------------
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const ngoUid = user.uid;


  // NGO details fetch
  const ngoRef = doc(db, "users", ngoUid);
  const ngoSnap = await getDoc(ngoRef);

  if (ngoSnap.exists()) {
    const ngoData = ngoSnap.data();
    ngoName = ngoData.name;
    dashboardTitle.innerText =
      `${ngoData.name} – NGO Operations Dashboard`;
  }

  loadFoodPosts(ngoUid);
  loadHistory(ngoUid);
  loadDeliveryBoys(ngoUid);

   // AUTO REFRESH (every 20 sec)
  setInterval(() => {
    loadFoodPosts(ngoUid);
    loadHistory(ngoUid);
  }, 20000);

  addDeliveryBtn.addEventListener("click", () =>
    addDeliveryBoy(ngoUid)
  );

  viewProfileBtn.addEventListener("click", () => {

  window.location.href = `profile.html?uid=${ngoUid}`;
});

});




// ---------------- SHOW / HIDE HISTORY ----------------
historyBtn.addEventListener("click", () => {
  if (historySection.style.display === "none") {
    historySection.style.display = "block";
    historyBtn.innerText = "Hide Request History";
  } else {
    historySection.style.display = "none";
    historyBtn.innerText = "View Request History";
  }
});

// ---------------- ACTIVE FOOD (POSTED) ----------------
async function loadFoodPosts(ngoUid) {
  foodList.innerHTML = "";

  const q = query(
    collection(db, "foodPosts"),
    where("status", "==", "posted")
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    foodList.innerHTML = "<p>No food donations available at the moment.</p>";
    return;
  }

  snapshot.forEach(docSnap => {
    const food = docSnap.data();

    const card = document.createElement("div");
    card.className = "food-card";

   card.innerHTML = `
  <h3>Donor: ${food.donorName}</h3>
  <p>Contact: ${food.donorMobile}</p>

  <h4>${food.foodType}</h4>

  <p><strong>Quantity:</strong> Serves approximately <b>${food.quantity}</b> people</p>
  <p><strong>Pickup Location:</strong> ${food.location}</p>
  <p><strong>Pickup Time:</strong> ${food.pickupTime}</p>

  <p>
    <a href="profile.html?uid=${food.donorId}">
      <strong>View Donor Details</strong>
    </a>
  </p>

  <select id="deliverySelect-${docSnap.id}">
    <option value="">Select delivery partner</option>
  </select>

  <button id="accept-${docSnap.id}">Accept donation</button>
`;


    loadDeliveryDropdown(`deliverySelect-${docSnap.id}`, ngoUid);

    card.querySelector(`#accept-${docSnap.id}`)
      .addEventListener("click", () => assignDeliveryBoy(docSnap.id));

    foodList.appendChild(card);
  });
}

// ---------------- HISTORY (NGO ACCEPTED FOOD) ----------------
async function loadHistory(ngoUid) {
  historyList.innerHTML = "";

  const q = query(
    collection(db, "foodPosts"),
    where("ngoId", "==", ngoUid)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    historyList.innerHTML = "<p>No requests handled yet.</p>";
    return;
  }

  // Status priority
  const statusOrder = {
    accepted: 1,
    picked: 2,
    delivered: 3
  };


  const foods = [];
  snapshot.forEach(docSnap => {
    foods.push({ id: docSnap.id, ...docSnap.data() });
  });


  foods.sort((a, b) => {
    return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
  });


  foods.forEach(food => {
    const div = document.createElement("div");

    div.className = `post-card timeline-item ${food.status}`;



    div.innerHTML = `
      <h4>${food.foodType}</h4>
      <p>Quantity: ${food.quantity}</p>
      <p>Pickup Location: ${food.location}</p>
      <p>Pickup Time: ${food.pickupTime}</p>
      <p>Status: <b>${food.status.replace("_"," ").toUpperCase()}</b></p>


      ${food.deliveryBoy ? 
        `
        <p>Delivery Partner: ${food.deliveryBoy.name} (${food.deliveryBoy.phone})</p>

        ` 
        : ""      }`;

    historyList.appendChild(div);
  });
}


// ---------------- DELIVERY DROPDOWN ----------------
async function loadDeliveryDropdown(selectId, ngoUid) {
  const q = query(
    collection(db, "users"),
    where("role", "==", "delivery"),
    where("createdByNgoId", "==", ngoUid)
  );

  const snapshot = await getDocs(q);
  const select = document.getElementById(selectId);
  if (!select) return;

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    const option = document.createElement("option");
    option.value = docSnap.id;
    option.text = `${d.name} (${d.phone})`;
    select.appendChild(option);
  });
}

// ---------------- ASSIGN DELIVERY BOY ----------------
async function assignDeliveryBoy(postId) {
  const select = document.getElementById(`deliverySelect-${postId}`);
  const deliveryBoyId = select.value;

  if (!deliveryBoyId) {
    showToast("Please select a delivery partner to continue","warning");
    return;
  }

  const boySnap = await getDoc(doc(db, "users", deliveryBoyId));
  const boyData = boySnap.data();
  const ngoSnap = await getDoc(doc(db, "users", auth.currentUser.uid));
const ngoData = ngoSnap.data();


  await updateDoc(doc(db, "foodPosts", postId), {
    status: "accepted",
    ngoId: auth.currentUser.uid,
    ngoName: ngoData.name,
    deliveryBoyId,
    deliveryBoy: {
      name: boyData.name,
      phone: boyData.phone
    },
    acceptedAt: serverTimestamp()
  });

  showToast("Food donation accepted successfully", "success");
  loadFoodPosts(auth.currentUser.uid);
  loadHistory(auth.currentUser.uid);
}

// ---------------- ADD DELIVERY BOY ----------------
async function addDeliveryBoy(ngoUid) {
  const newBoyName = document.getElementById("newBoyName");
  const newBoyEmail = document.getElementById("newBoyEmail");
  const newBoyPassword = document.getElementById("newBoyPassword");
  const newBoyPhone = document.getElementById("newBoyPhone");

  const name = newBoyName.value;
  const email = newBoyEmail.value;
  const password = newBoyPassword.value;
  const phone = newBoyPhone.value;

  if (!name || !email || !password || !phone) {
    showToast("Please fill in all the required details", "warning");
    return;
  }

  // Mobile validation 
const isValidMobile = /^[6-9]\d{9}$/.test(phone);

if (!isValidMobile) {
  showToast(
    "Please enter a valid 10-digit Indian mobile number",
    "error"
  );
  return;
}

  try {
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    const deliveryUid = userCredential.user.uid;

    await setDoc(doc(db, "users", deliveryUid), {
      name,
      email,
      phone,
      role: "delivery",
      createdByNgoId: ngoUid,
      createdByNgoName: ngoName,
      rating: 0
    });

        showToast("Delivery partner added successfully.", "success");




    // Clear form
    newBoyName.value = "";
    newBoyEmail.value = "";
    newBoyPassword.value = "";
    newBoyPhone.value = "";

        loadDeliveryBoys(ngoUid);

  } catch (error) {
    showToast("Unable to add delivery partner. Please try again.", "error");

  }
}

// ---------------- LOAD DELIVERY BOYS ----------------
async function loadDeliveryBoys(ngoUid) {
  boysList.innerHTML = "";

  const q = query(
    collection(db, "users"),
    where("role", "==", "delivery"),
    where("createdByNgoId", "==", ngoUid)
  );

  const snapshot = await getDocs(q);

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    const li = document.createElement("li");
    li.innerText = `${d.name} — ${d.phone}`;
    boysList.appendChild(li);
  });
}

const contactBtn = document.getElementById("contactBtn");

contactBtn.addEventListener("click", () => {
  window.location.href = "contact.html";
});


// ---------------- LOGOUT ----------------
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});



