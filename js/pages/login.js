const passwordInput = document.getElementById("login-password");
const togglePasswordBtn = document.getElementById("toggle-password-btn");
const eyeOpenIcon = document.getElementById("eye-open-icon");
const eyeClosedIcon = document.getElementById("eye-closed-icon");

togglePasswordBtn?.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";

  eyeOpenIcon.classList.toggle('hidden');
  eyeClosedIcon.classList.toggle('hidden');
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Ocultar contraseña" : "Mostrar contraseña"
  );
});