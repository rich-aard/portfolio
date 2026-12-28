const contactEndpoint =
  "https://script.google.com/macros/s/AKfycby8hWxHLlJ2D_BEeZoRlpumbat1uetABcvewsY4syuvcLsQlWlUDerAYJyiT6dtUmYLgA/exec";

const form = document.getElementById("portfolio-contact-form");
const formStatus = document.getElementById("form-status");
const submitButton = form.querySelector(".submit-btn");

function showStatus(state, message) {
  formStatus.dataset.state = state;
  formStatus.textContent = message;
}

async function submitMessage(event) {
  event.preventDefault();
  if (submitButton.disabled) return;

  const fields = new FormData(form);
  const token = fields.get("cf-turnstile-response");
  if (!token) {
    showStatus("error", "Please complete the verification and try again.");
    return;
  }

  const payload = {
    name: fields.get("name"),
    email: fields.get("email"),
    message: fields.get("message"),
    website: fields.get("website"), // Honeypot
    token,
  };

  submitButton.disabled = true;
  showStatus("pending", "Sending your message...");

  try {
    // Apps Script returns an opaque response, so delivery cannot be confirmed.
    await fetch(contactEndpoint, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(payload),
    });

    const current = new FormData(form);
    if (["name", "email", "message"].every((key) => current.get(key) === payload[key])) {
      form.reset();
    }
    showStatus("submitted", "Message submitted. Delivery is unconfirmed.");
  } catch (error) {
    showStatus("error", "Could not send your message. Please try again.");
    console.error("Submission error:", error);
  } finally {
    setTimeout(() => {
      submitButton.disabled = false;
    }, 5000);
    window.turnstile?.reset();
  }
}


form.addEventListener("submit", submitMessage);

// A fixed seed keeps the same ridge lines and print texture on every visit.
function drawLandscape(canvas) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  let seed = 2707;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  ctx.fillStyle = "#eceae1";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#d74c1b";
  ctx.beginPath();
  ctx.arc(787, 398, 229, 0, Math.PI * 2);
  ctx.fill();

  function ridge(color, points) {
    function segment(x, y, endX, endY) {
      const span = endX - x;
      if (span <= 2) {
        ctx.lineTo(endX, endY);
        return;
      }
      const midX = x + span / 2;
      const midY = (y + endY) / 2 + (random() - .5) * span ** .8;
      segment(x, y, midX, midY);
      segment(midX, midY, endX, endY);
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, points[0]);
    const step = width / (points.length - 1);
    for (let i = 1; i < points.length; i++) {
      segment((i - 1) * step, points[i - 1], i * step, points[i]);
    }
    ctx.lineTo(width, height);
    ctx.fill();
  }

  ridge("#c7c5bc", [590, 505, 574, 490, 385, 510, 560, 620, 505, 580, 490, 380, 440]);
  ridge("#989891", [710, 630, 660, 542, 610, 650, 728, 674, 606, 552, 460]);
  ridge("#656662", [490, 530, 670, 735, 790, 820, 786, 890, 923]);
  ridge("#393b38", [1050, 955, 890, 900, 810, 730, 690, 570]);
  ridge("#181916", [745, 805, 935, 970, 1070, 1120, 1070, 1025, 900]);

  const print = ctx.getImageData(0, 0, width, height);
  for (let i = 0; i < print.data.length; i += 4) {
    const grain = (random() - .5) * 64;
    for (let c = 0; c < 3; c++) print.data[i + c] += grain;
  }
  ctx.putImageData(print, 0, 0);
}

drawLandscape(document.querySelector("canvas"));
