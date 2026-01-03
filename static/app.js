const fileInput = document.getElementById("fileInput");
const predictBtn = document.getElementById("predictBtn");
const clearBtn = document.getElementById("clearBtn");

const previewImg = document.getElementById("previewImg");
const fileNameEl = document.getElementById("fileName");
const statusEl = document.getElementById("status");

const top1El = document.getElementById("top1");
const top5El = document.getElementById("top5");

let selectedFile = null;

function setStatus(msg, kind = "muted") {
  statusEl.className = `status ${kind}`;
  statusEl.textContent = msg || "";
}

function pct(x) {
  // score is usually 0..1 from transformers pipeline output [file:4]
  return `${(x * 100).toFixed(2)}%`;
}

function resetUI() {
  selectedFile = null;
  fileInput.value = "";

  previewImg.src = "";
  previewImg.style.display = "none";
  fileNameEl.textContent = "";

  top1El.textContent = "No prediction yet.";
  top1El.className = "top1 muted";

  top5El.innerHTML = "";

  predictBtn.disabled = true;
  clearBtn.disabled = true;

  setStatus("");
}

fileInput.addEventListener("change", () => {
  const f = fileInput.files?.[0];
  if (!f) {
    resetUI();
    return;
  }

  selectedFile = f;
  predictBtn.disabled = false;
  clearBtn.disabled = false;

  fileNameEl.textContent = f.name;

  const url = URL.createObjectURL(f);
  previewImg.src = url;
  previewImg.style.display = "block";

  top1El.textContent = "Ready to predict.";
  top1El.className = "top1 muted";
  top5El.innerHTML = "";
  setStatus("");
});

predictBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  setStatus("Uploading & predicting...", "muted");
  predictBtn.disabled = true;

  try {
    const form = new FormData();
    form.append("file", selectedFile); // must be "file" [file:4]

    const res = await fetch("/predict", {
      method: "POST",
      body: form
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Server error (${res.status}): ${text}`);
    }

    const data = await res.json();
    // data.top1 and data.top5 come from your API response [file:4]
    const best = data.top1;
    const list = data.top5;

    top1El.className = "top1";
    top1El.textContent = `${best.label} — ${pct(best.score)}`;

    top5El.innerHTML = "";
    for (const p of list) {
      const li = document.createElement("li");
      li.textContent = `${p.label} — ${pct(p.score)}`;
      top5El.appendChild(li);
    }

    setStatus("Done.", "ok");
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Prediction failed.", "err");
  } finally {
    predictBtn.disabled = !selectedFile ? true : false;
  }
});

clearBtn.addEventListener("click", () => resetUI());

resetUI();
