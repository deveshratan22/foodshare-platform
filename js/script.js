function goToLogin() {
  window.location.href = "login.html";
}

function goToSignup() {
  window.location.href = "signup.html";
}


const steps = document.querySelectorAll(".flow-step");
let current = 0;

setInterval(() => {
  steps.forEach(step => step.classList.remove("active"));
  steps[current].classList.add("active");

  current = (current + 1) % steps.length;
}, 1500);
