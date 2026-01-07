// ---------------- HELPER FUNCTION ----------------
function updateRule(el, isValid) {
  if (!el) return;

  el.textContent = el.textContent.replace(
    /^[❌✅]/,
    isValid ? "✅" : "❌"
  );
  el.style.color = isValid ? "#2ecc71" : "#e74c3c";
}

// ---------------- PASSWORD TOGGLE ----------------
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

if (togglePassword && passwordInput) {
  togglePassword.addEventListener("click", () => {
    const type =
      passwordInput.type === "password" ? "text" : "password";

    passwordInput.type = type;
    togglePassword.textContent = type === "password" ? "👁️" : "🙈";
  });
}

// ---------------- PASSWORD RULES ----------------
const hintBox = document.getElementById("passwordHint");

if (passwordInput && hintBox) {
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
}

// ---------------- MOBILE VALIDATION ----------------
const mobileInput = document.getElementById("mobile");

if (mobileInput) {
  mobileInput.addEventListener("input", () => {
    mobileInput.value = mobileInput.value.replace(/\D/g, "");
    if (mobileInput.value.length > 10) {
      mobileInput.value = mobileInput.value.slice(0, 10);
    }
  });

  mobileInput.addEventListener("blur", () => {
    const isValid = /^[6-9]\d{9}$/.test(mobileInput.value);
    mobileInput.style.borderColor = isValid ? "#2ecc71" : "#e74c3c";
  });
}
