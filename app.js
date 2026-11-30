/* Nukkad Passport interactive demo. All data and voice actions are simulated locally. */
(() => {
  const toast = (message) => {
    let node = document.getElementById("demo-toast");
    if (!node) {
      node = document.createElement("div");
      node.id = "demo-toast";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      Object.assign(node.style, {
        position: "fixed", zIndex: "20", left: "50%", bottom: "18px",
        transform: "translateX(-50%)", maxWidth: "min(350px, calc(100vw - 32px))",
        padding: "10px 14px", borderRadius: "12px", background: "#14231E",
        color: "white", font: "14px/1.4 system-ui, sans-serif", boxShadow: "0 4px 18px #14231e44"
      });
      document.body.append(node);
    }
    node.textContent = message;
    node.hidden = false;
    clearTimeout(node.timer);
    node.timer = setTimeout(() => { node.hidden = true; }, 2600);
  };

  const say = (text, lang = "hi-IN") => {
    if (!("speechSynthesis" in window)) return toast("Speech playback is not available in this browser.");
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    speechSynthesis.speak(utterance);
  };

  const listingKey = "nukkad-listing-confirmed";
  const indexInput = document.getElementById("msg");
  if (indexInput) {
    document.getElementById("play-note")?.addEventListener("click", () => {
      say("नमस्ते, सूती कुर्ता चार सौ पचास रुपये, फॉर्मल शर्ट छह सौ रुपये।");
      toast("Playing a browser-generated sample voice note.");
    });

    document.getElementById("confirm-listing")?.addEventListener("click", () => {
      localStorage.setItem(listingKey, "yes");
    });

    const editButton = document.getElementById("edit-items");
    const rows = [...document.querySelectorAll(".item-row")];
    let editing = false;
    editButton?.addEventListener("click", () => {
      editing = !editing;
      rows.forEach((row) => { row.contentEditable = String(editing); });
      editButton.innerHTML = editing
        ? "<span>सहेजें</span><span style=\"font-size:12px;font-weight:400\">Save edits</span>"
        : "<span>बदलें</span><span style=\"font-size:12px;font-weight:400\">Edit</span>";
      if (!editing) {
        toast("Sample item edits saved for this demo session.");
      } else toast("Edit the sample item names or prices, then tap Save edits.");
    });

    const send = (value) => {
      const text = value.trim();
      if (!text) return;
      const area = document.getElementById("chat-area");
      const bubble = document.createElement("div");
      bubble.textContent = text;
      Object.assign(bubble.style, {
        alignSelf: "flex-end", maxWidth: "250px", boxSizing: "border-box",
        padding: "8px 12px", borderRadius: "14px 14px 4px 14px", background: "#D4EEE6"
      });
      area?.append(bubble);
      indexInput.value = "";
      toast("Message added to this sample chat.");
    };
    indexInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); send(indexInput.value); }
    });
    document.getElementById("voice-input")?.addEventListener("click", () => {
      indexInput.value = "दुपट्टा खत्म";
      send(indexInput.value);
      toast("Added sample voice update: दुपट्टा खत्म");
    });
  }

  const listingStatus = document.getElementById("listing-status");
  if (listingStatus && localStorage.getItem(listingKey) === "yes") {
    listingStatus.textContent = "Listing confirmed just now";
  }
  const stockCounts = [...document.querySelectorAll(".stock-count")];
  if (stockCounts.length) {
    const saved = Number(localStorage.getItem("nukkad-stock"));
    if (Number.isFinite(saved) && saved >= 0) stockCounts[0].textContent = String(saved);
    document.getElementById("stock-update")?.addEventListener("click", () => {
      const next = Math.max(0, Number(stockCounts[0].textContent) - 1);
      stockCounts[0].textContent = String(next);
      localStorage.setItem("nukkad-stock", String(next));
      toast(`Sample stock updated: ${next} cotton kurtas left.`);
    });
  }

  const query = document.getElementById("q");
  if (query) {
    const cards = [...document.querySelectorAll("[data-search-card]")];
    const summary = document.getElementById("search-summary");
    const filter = () => {
      const value = query.value.trim().toLocaleLowerCase();
      let count = 0;
      cards.forEach((card) => {
        const terms = card.dataset.searchTerms.toLocaleLowerCase();
        const visible = !value || terms.includes(value);
        card.hidden = !visible;
        card.style.display = visible ? "flex" : "none";
        if (visible) count++;
      });
      summary.textContent = count
        ? `${count} ${count === 1 ? "shop" : "shops"} match this search, cheapest first`
        : "No sample shops match. Try “kurta”, “cotton”, “गणेश” or “मीरा”.";
    };
    query.addEventListener("input", filter);
    filter();
    document.getElementById("voice-search")?.addEventListener("click", () => {
      query.value = "सूती कुर्ता";
      filter();
      toast("Sample voice search recognized: सूती कुर्ता");
    });
  }

  const shareButton = document.getElementById("share-record");
  if (shareButton) {
    let shared = false;
    shareButton.addEventListener("click", () => {
      shared = !shared;
      shareButton.textContent = shared ? "Sample consent on · tap to withdraw" : "Review sample sharing consent";
      toast(shared ? "Sample consent recorded on this device only." : "Sample consent withdrawn.");
    });
  }
})();
