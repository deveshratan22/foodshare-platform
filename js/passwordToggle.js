// ---------------- PASSWORD TOGGLE ----------------
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

togglePassword.addEventListener("click", () => {
  const type =
    passwordInput.getAttribute("type") === "password"
      ? "text"
      : "password";

  passwordInput.setAttribute("type", type);
  togglePassword.textContent = type === "password" ? "👁️" : "🙈";
});

// ---------------- PASSWORD RULES (LIVE HINT) ----------------
const hintBox = document.getElementById("passwordHint");

const rules = {
  length: document.getElementById("rule-length"),
  upper: document.getElementById("rule-upper"),
  lower: document.getElementById("rule-lower"),
  number: document.getElementById("rule-number"),
  special: document.getElementById("rule-special")
};

passwordInput.addEventListener("focus", () => {
  hintBox.style.display = "block";
});

passwordInput.addEventListener("blur", () => {
  hintBox.style.display = "none";
});

passwordInput.addEventListener("input", () => {
  const val = passwordInput.value;

  updateRule(rules.length, val.length >= 8);
  updateRule(rules.upper, /[A-Z]/.test(val));
  updateRule(rules.lower, /[a-z]/.test(val));
  updateRule(rules.number, /[0-9]/.test(val));
  updateRule(rules.special, /[@$!%*?&]/.test(val));
});

function updateRule(el, isValid) {
  el.textContent = el.textContent.replace(/^[❌✅]/, isValid ? "✅" : "❌");
  el.style.color = isValid ? "#2ecc71" : "#e74c3c";
}

// ---------------- MOBILE NUMBER VALIDATION ----------------
const mobileInput = document.getElementById("mobile");

mobileInput.addEventListener("input", () => {
  // only digits 
  mobileInput.value = mobileInput.value.replace(/\D/g, "");

  // max 10 digits
  if (mobileInput.value.length > 10) {
    mobileInput.value = mobileInput.value.slice(0, 10);
  }
});

mobileInput.addEventListener("blur", () => {
  const mobile = mobileInput.value;

  // Indian valid mobile number
  const isValid = /^[6-9]\d{9}$/.test(mobile);

  if (!isValid && mobile.length > 0) {
    mobileInput.style.borderColor = "#e74c3c";
  } else {
    mobileInput.style.borderColor = "#2ecc71";
  }
});
