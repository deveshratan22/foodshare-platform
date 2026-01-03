// toast.js
let toastTimeout;

function createToastContainer() {
  if (!document.getElementById("toast")) {
    const toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
}

export function showToast(message, type = "success", duration = 3000) {
  createToastContainer();

  const toast = document.getElementById("toast");

  toast.className = "";
  toast.textContent = message;
  toast.classList.add("show", type);

  return new Promise((resolve) => {
    setTimeout(() => {
      toast.classList.remove("show");
      resolve();
    }, duration);
  });
}
