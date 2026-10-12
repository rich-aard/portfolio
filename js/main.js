/**
 * @param {Event} event - The click event object
 * @param {string} tabId - The ID of the targeted tab container
 */
function openTab(event, tabId) {
  const tabContents = document.getElementsByClassName("tab-content");
  const tabButtons = document.getElementsByClassName("tab-btn");

  for (let i = 0; i < tabContents.length; i++) {
    tabContents[i].classList.remove("active-content");
  }

  for (let i = 0; i < tabButtons.length; i++) {
    tabButtons[i].classList.remove("active");
  }

  document.getElementById(tabId).classList.add("active-content");
  event.currentTarget.classList.add("active");
}

document
  .getElementById("portfolio-contact-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const form = this;
    const statusDiv = document.getElementById("form-status");
    const submitBtn = form.querySelector(".submit-btn");

    const tokenField = form.querySelector('[name="cf-turnstile-response"]');
    const token = tokenField ? tokenField.value : "";

    if (!token) {
      statusDiv.style.color = "#dc3545";
      statusDiv.innerText = "Please complete the verification and try again.";
      return;
    }

    submitBtn.disabled = true;
    statusDiv.style.color = "#ffc107";
    statusDiv.innerText = "Sending your message...";

    const formData = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      message: document.getElementById("message").value,
      website: document.getElementById("website").value, // honeypot
      token: token,
    };

    const googleScriptUrl =
      "https://script.google.com/macros/s/AKfycby8hWxHLlJ2D_BEeZoRlpumbat1uetABcvewsY4syuvcLsQlWlUDerAYJyiT6dtUmYLgA/exec";

    try {
      await fetch(googleScriptUrl, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(formData),
      });

      statusDiv.style.color = "#28a745";
      statusDiv.innerText = "Message has been sent successfully.";

      setTimeout(() => {
        form.reset();
        statusDiv.innerText = "";
      }, 3000);
    } catch (error) {
      statusDiv.style.color = "#dc3545";
      statusDiv.innerText = "ERROR: CHANNELS BLOCKED. TRANSMISSION FAILED.";
      console.error("Submission error:", error);
    } finally {
      if (window.turnstile) turnstile.reset();
      setTimeout(() => {
        submitBtn.disabled = false;
      }, 5000);
    }
  });
