(() => {
  window.AlfaCodeNowDemoContent = Object.freeze({
    html: `<main class="demo-card">
  <span class="demo-eyebrow">ALFACODENOW DEMO</span>
  <h1>Build something great.</h1>
  <p>Edit the HTML, CSS, or JS tabs to see your changes here.</p>
  <button id="demo-counter" type="button">Clicked 0 times</button>
</main>`,
    css: `.demo-card {
  max-width: 520px;
  margin: 48px auto;
  padding: 32px;
  border: 1px solid #d8e2f0;
  border-radius: 16px;
  background: #ffffff;
  color: #17243a;
  font-family: system-ui, sans-serif;
  box-shadow: 0 12px 32px rgba(20, 45, 80, 0.12);
}

.demo-eyebrow {
  color: #1769bd;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.demo-card h1 {
  margin: 14px 0 8px;
  font-size: clamp(24px, 5vw, 36px);
}

.demo-card p {
  color: #617087;
  line-height: 1.6;
}

.demo-card button {
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 8px;
  background: #1769bd;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}

.demo-card button:hover {
  background: #105596;
}`,
    javascript: `const counterButton = document.getElementById("demo-counter");
let clickCount = 0;

counterButton.addEventListener("click", () => {
  clickCount += 1;
  counterButton.textContent = "Clicked " + clickCount + " times";
});`
  });
})();