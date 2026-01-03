# 🍽️ FoodShare – Food Waste Management Platform

FoodShare is a full-stack web application designed to reduce food waste by connecting **Food Donors**, **NGOs**, and **Delivery Partners** on a single platform.  
The system ensures transparency, accountability, and smooth coordination so that surplus food reaches the people who need it most.

This project was developed as a **client-based / freelance project**, with real-world workflow, role-based access control, and Firebase-powered backend.

---

## Key Features

### User Roles
- **Donor**
  - Create food donation posts
  - View donation history

- **NGO**
  - View available food donations
  - Assign delivery partners
  - Track food pickup & delivery status
  - Manage delivery partners

- **Delivery Partner**
  - View assigned pickups
  - Mark food as picked & delivered
  - Submit donor reviews

- **Admin**
  - View all user profiles
  - Read donor reviews
  - Handle contact / feedback messages

---


## Feature Completion Checklist

All core and advanced features planned for the FoodShare platform have been fully implemented and tested.

### Donor Dashboard
- View active and completed food donations
- Hide delivered posts automatically
- Quantity handled as number of people served
- NGO details visible once donation is accepted
- Profile page with impact badge (based on people fed)
- Password visibility toggle
- Forgot password support
- Toast notifications instead of alerts

### NGO Dashboard
- View all available food donations
- Donations hidden once accepted by any NGO
- Assign delivery partners to accepted donations
- Delivery partner list managed internally
- Donation history with status flow (accepted → picked → delivered)
- Profile page with total people served
- Password visibility toggle and recovery
- Contact / chat option available
- Footer present on all pages

### Delivery Partner Dashboard
- View assigned pickups only
- Pickup status handling (Picked / Delivered)
- Donor name and contact details visible
- NGO name displayed on dashboard
- Simple workflow: Login → Pickup → Deliver → Review
- No profile edit access (intentional role restriction)

### Review & Rating System
- Delivery partner submits review after delivery
- Rating impacts donor profile score
- Review questions customized for real pickup flow
- Admin can view reviews by donor ID

### Admin Panel
- Manually added admin accounts
- View all users (Donor / NGO / Delivery)
- Filter users by role
- View donor reviews
- Read and manage user messages
- Mark messages as completed

### General Platform Features
- Role-based authentication & access control
- Secure Firestore rules
- Firebase Authentication integration
- Mobile number validation (10-digit restriction)
- Password strength criteria enforced at signup
- Password info tooltip for better UX
- Automatic redirect after signup based on role
- Toast-based feedback system across the app
- Footer included on every page
- UI & text enhancements throughout
- Index / Landing page with branding and navigation

-----



## Security & Access Control
- Firebase Authentication (Email & Password)
- Firestore Security Rules with:
  - Role-based access
  - Restricted writes & updates
  - Safe handling of ratings & reviews
- Client-side Auth Guards for page protection

---

## Tech Stack

### Frontend
- HTML5
- CSS3 (Responsive UI)
- Vanilla JavaScript (ES Modules)

### Backend / Services
- **Firebase Authentication**
- **Firebase Firestore**
- Firebase Security Rules

---

## Project Structure

|- index.html
|- signup.html
|- login.html
|- donor.html
|- ngo.html
|- delivery.html
|- review.html
|- admin.html
|- profile.html
|- contact.html
|
|- css/
|   |- style.css
|   |- login.css
|   |- signup.css
|   |- admin.css
|   |- contact.css
|   |- delivery.css
|   |- donor.css
|   |- ngo.css
|   |- profile.css
|   |- review.css
|   |- toast.css
|   |- footer.css
|
|- js/
|   |- admin.js
|   |- auth.js
|   |- authGuard.js
|   |- contact.js
|   |- delivery.js
|   |- donor.js
|   |- firebase.js
|   |- footer.js
|   |- login.js
|   |- ngo.js
|   |- passwordToggle.js
|   |- profile.js
|   |- review.js
|   |- script.js
|   |- toast.js
|
|- components/
|   |- footer.html
|
|- assets/
|   |- ...


## Firebase Setup (IMPORTANT)

To run this project, **you must configure your own Firebase project**.

### Step 1: Create Firebase Project
1. Go to  https://console.firebase.google.com
2. Create a new project
3. Enable:
   - **Authentication → Email/Password**
   - **Firestore Database**

---

### Step 2: Get Firebase SDK Config
From Firebase Console:
- Project Settings → General → Web App
- Copy the Firebase configuration object

---

### Step 3: Configure `firebase.js`

Open **`js/firebase.js`** and replace the config:

/** 
// Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// YOUR FIREBASE CONFIG HERE
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Init Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Secondary auth (ONLY for creating users)
export const secondaryAuth = getAuth(
  initializeApp(firebaseConfig, "Secondary")
);
export const db = getFirestore(app);

**/ 

Without this step, signup/login will NOT work.

---

### Step 4: Firestore Security Rules

Make sure to deploy the Firestore rules provided with this project in:

Firebase Console → Firestore → Rules



### Running the Project

### Option 1: Using Live Server (Recommended)

Open project folder in VS Code

Right click index.html

Select Open with Live Server


### Option 2: Local Server

Use any local server (because ES Modules require HTTP, not file://)



### Tested Workflows

Signup & Login

Role-based dashboards

NGO → Add delivery partners

Assign delivery partners to food

Delivery pickup & delivery flow

Donor rating & review system

Admin panel access

Contact / feedback submission

## 📌 Project Status
- Current Status: Completed & Production Ready
- Type: Freelance Client Project
- Maintenance: Client-managed Firebase setup



### Contact

For questions, feedback, or customization:

📧 Email: deveshratan22@gmail.com

🌐 Portfolio: https://deveshratan.netlify.app/



### Disclaimer

This project was developed as a freelance / client project and demonstrates real-world application architecture, security practices, and role-based workflows.


❤️ Final Note

FoodShare is not just a technical solution, it represents how technology can be used responsibly to solve real social problems like food waste and hunger.

