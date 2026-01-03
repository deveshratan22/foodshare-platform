fetch("components/footer.html")
  .then(res => res.text())
  .then(html => {
    document.body.appendChild(
  document.createRange().createContextualFragment(html)
);


    // Auto year
    const yearEl = document.getElementById("year");
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  })
  .catch(err => console.error("Footer load failed", err));
