// Küçük arayüz yardımcıları (framework yok, sade JavaScript)

document.addEventListener("DOMContentLoaded", () => {
  // Flash mesajları: kapatma butonu ve 5 saniye sonra otomatik kaybolma
  document.querySelectorAll(".flash").forEach((flash) => {
    const close = () => {
      flash.classList.add("hide");
      setTimeout(() => flash.remove(), 300);
    };
    flash.querySelector(".flash-close")?.addEventListener("click", close);
    setTimeout(close, 5000);
  });

  // Silme gibi geri alınamayan işlemlerden önce onay iste
  document.querySelectorAll("form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!confirm(form.dataset.confirm)) event.preventDefault();
    });
  });
});
