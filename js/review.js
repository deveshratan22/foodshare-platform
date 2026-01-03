import { auth, db } from "./firebase.js";
import {showToast} from "./toast.js";

import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

const params = new URLSearchParams(window.location.search);
const donorId = params.get("donorId");
const postId = params.get("postId");

document.getElementById("submitReview").addEventListener("click", submitReview);

onAuthStateChanged(auth, user => {
  if (!user) window.location.href = "login.html";
});

async function submitReview() {
  const stars = Number(document.getElementById("stars").value);

  if (!stars || stars < 1 || stars > 5) {
    showToast("Please enter a valid rating between 1 and 5", "warning");
    return;
  }

const answers = {
  foodFreshness: document.getElementById("q1").value,     // Fresh & suitable
  quantityAccuracy: document.getElementById("q2").value, // Quantity as described
  hygiene: document.getElementById("q3").value,           // Packed & hygienic
  donorCooperation: document.getElementById("q4").value, // Cooperative donor
  pickupExperience: document.getElementById("q5").value  // Smooth handover
};

if (Object.values(answers).includes("")) {
  showToast(
    "Please answer all the questions before submitting feedback",
    "warning"
  );
  return;
}





  // Save review
  await addDoc(collection(db, "donorReviews"), {
    donorId,
    postId,
    deliveryBoyId: auth.currentUser.uid,
    stars,
    answers,
    createdAt: serverTimestamp()
  });

  // Update donor rating
  const donorRef = doc(db, "users", donorId);
  const donorSnap = await getDoc(donorRef);

  const oldAvg = donorSnap.data().avgRating || 0;
  const total = donorSnap.data().totalReviews || 0;

  const newTotal = total + 1;
  const newAvg = ((oldAvg * total) + stars) / newTotal;

  await updateDoc(donorRef, {
    avgRating: Number(newAvg.toFixed(1)),
    totalReviews: newTotal
  });
  showToast(
  "Thank you for your feedback. It has been submitted successfully. Redirecting...",
  "success"
);

  window.location.href = "delivery.html";
}
