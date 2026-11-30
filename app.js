/* Nukkad Passport demo interactions. This static prototype uses sample data only. */
(() => {
  const KEY = "nukkad-demo-v2";
  const productsDefault = {
    kurta: { hi: "सूती कुर्ता", en: "Cotton kurta", price: 450, stock: 12 },
    shirt: { hi: "फॉर्मल शर्ट", en: "Formal shirt", price: 600, stock: 8 },
    bedsheet: { hi: "चादर (डबल)", en: "Double bedsheet", price: 350, stock: 15 },
    dupatta: { hi: "दुपट्टा", en: "Dupatta", price: 180, stock: 20 }
  };
  const offersDefault = {
    meera: {
      kurta: { price: 480, stock: 5 }, shirt: { price: 640, stock: 3 },
      bedsheet: { price: 520, stock: 9 }, dupatta: { price: 210, stock: 7 }
    },
    patel: {
      kurta: { price: 520, stock: 2 }, shirt: { price: 580, stock: 0 },
      bedsheet: { price: 410, stock: 3 }, dupatta: { price: 200, stock: 5 }
    }
  };
  const stores = {
    shree: { hi: "श्री गणेश कपड़ा केंद्र", en: "Shree Ganesh Cloth Centre", distance: 0.4, closing: "9 pm" },
    meera: { hi: "मीरा वस्त्रालय", en: "Meera Vastralaya", distance: 0.9, closing: "8:30 pm" },
    patel: { hi: "पटेल गारमेंट्स", en: "Patel Garments", distance: 1.6, closing: "9 pm" }
  };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const freshState = () => ({
    products: clone(productsDefault), offers: clone(offersDefault),
    confirmed: false, consent: false, selectedStore: "shree", selectedProduct: "kurta"
  });
  let state = freshState();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.products && saved.offers) state = { ...state, ...saved };
  } catch { /* A malformed or unavailable local demo state falls back to samples. */ }
  const persist = () => localStorage.setItem(KEY, JSON.stringify(state));
  const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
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
    node.timer = setTimeout(() => { node.hidden = true; }, 2800);
  };
  const say = (text, lang = "hi-IN") => {
    if (!("speechSynthesis" in window)) return toast("Speech playback is not available in this browser.");
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    speechSynthesis.speak(utterance);
  };
  const productAt = (storeId, productId) => storeId === "shree"
    ? state.products[productId]
    : state.offers[storeId][productId];

  document.getElementById("reset-demo")?.addEventListener("click", () => {
    state = freshState();
    persist();
    sessionStorage.removeItem("nukkad-voice-index");
    location.href = "index.html";
  });

  const msg = document.getElementById("msg");
  if (msg) {
    const productRows = [...document.querySelectorAll(".item-row")];
    const renderProducts = () => productRows.forEach((row) => {
      const item = state.products[row.dataset.productId];
      if (!item) return;
      row.querySelector(".item-hi").textContent = item.hi;
      row.querySelector(".item-en").textContent = item.en;
      row.querySelector(".item-stock").textContent = item.stock;
      row.querySelector(".item-price").textContent = money(item.price);
    });
    renderProducts();

    document.getElementById("play-note")?.addEventListener("click", () => {
      say("नमस्ते, सूती कुर्ता चार सौ पचास रुपये, फॉर्मल शर्ट छह सौ रुपये।");
      toast("Playing a browser-generated sample voice note.");
    });
    document.getElementById("confirm-listing")?.addEventListener("click", () => {
      state.confirmed = true;
      state.selectedStore = "shree";
      persist();
    });

    const editButton = document.getElementById("edit-items");
    let editing = false;
    const editableFields = productRows.flatMap((row) => [
      row.querySelector(".item-hi"), row.querySelector(".item-en"),
      row.querySelector(".item-stock"), row.querySelector(".item-price")
    ]);
    editButton?.addEventListener("click", () => {
      editing = !editing;
      editableFields.forEach((field) => {
        field.contentEditable = String(editing);
        field.style.outline = editing ? "1px dashed #0F6B5C" : "";
        field.style.borderRadius = editing ? "4px" : "";
      });
      editButton.innerHTML = editing
        ? "<span>सहेजें</span><span style=\"font-size:12px;font-weight:400\">Save edits</span>"
        : "<span>बदलें</span><span style=\"font-size:12px;font-weight:400\">Edit</span>";
      if (editing) return toast("Edit names, quantities, and prices; then tap Save edits.");
      productRows.forEach((row) => {
        const item = state.products[row.dataset.productId];
        item.hi = row.querySelector(".item-hi").textContent.trim() || item.hi;
        item.en = row.querySelector(".item-en").textContent.trim() || item.en;
        item.stock = Math.max(0, parseInt(row.querySelector(".item-stock").textContent, 10) || 0);
        item.price = Math.max(0, parseInt(row.querySelector(".item-price").textContent.replace(/\D/g, ""), 10) || 0);
      });
      renderProducts();
      persist();
      toast("Catalog saved for this demo. The shop and search now use these values.");
    });

    const fileInput = document.getElementById("shelf-file");
    const preview = document.getElementById("shelf-preview");
    const illustration = document.getElementById("shelf-illustration");
    const scanButton = document.getElementById("scan-photo");
    const scanStatus = document.getElementById("scan-status");
    fileInput?.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return toast("Choose an image file for the shelf photo.");
      const reader = new FileReader();
      reader.onload = () => {
        preview.src = String(reader.result);
        preview.hidden = false;
        illustration.hidden = true;
        scanButton.disabled = false;
        scanButton.style.opacity = "1";
        scanStatus.textContent = `${file.name} selected · ready for sample scan`;
      };
      reader.readAsDataURL(file);
    });
    scanButton?.addEventListener("click", () => {
      scanButton.disabled = true;
      scanButton.textContent = "Scanning sample…";
      scanStatus.textContent = "Reading shelf photo…";
      setTimeout(() => {
        scanButton.disabled = false;
        scanButton.textContent = "Scan photo (sample)";
        scanStatus.textContent = "Sample scan: 4 suggested items below. Review and edit before confirming. No image AI was run.";
        toast("Sample scan complete. Review the suggested catalog.");
      }, 800);
    });

    const send = (text) => {
      const area = document.getElementById("chat-area");
      const bubble = document.createElement("div");
      bubble.textContent = text;
      Object.assign(bubble.style, {
        alignSelf: "flex-end", maxWidth: "250px", boxSizing: "border-box",
        padding: "8px 12px", borderRadius: "14px 14px 4px 14px", background: "#D4EEE6"
      });
      area.append(bubble);
      const stockMatch = text.toLocaleLowerCase().match(/(dupatta|दुपट्टा).*(finish|out|खत्म)|(finish|out|खत्म).*(dupatta|दुपट्टा)/);
      if (stockMatch) {
        state.products.dupatta.stock = 0;
        renderProducts();
        persist();
        toast("Sample catalog updated: Dupatta marked out of stock.");
      } else toast("Message added to this sample chat.");
      area.scrollTop = area.scrollHeight;
    };
    msg.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && msg.value.trim()) {
        event.preventDefault();
        send(msg.value.trim());
        msg.value = "";
      }
    });
    document.getElementById("voice-input")?.addEventListener("click", () => {
      send("दुपट्टा खत्म");
      toast("Sample Hindi update applied. Voice recognition is simulated.");
    });
  }

  const listingStatus = document.getElementById("listing-status");
  if (listingStatus) listingStatus.textContent = state.confirmed ? "Listing confirmed just now" : "Sample listing · preview";
  const shopRoot = document.querySelector("[data-shop-product]");
  if (shopRoot) {
    const storeId = stores[state.selectedStore] ? state.selectedStore : "shree";
    const store = stores[storeId];
    document.getElementById("shop-name-hi").textContent = store.hi;
    document.getElementById("shop-name-en").textContent = `${store.en} · Kondhwa Budruk, Pune`;
    document.querySelectorAll("[data-shop-product]").forEach((row) => {
      const id = row.dataset.shopProduct;
      const product = storeId === "shree" ? state.products[id] : productAt(storeId, id);
      row.querySelector(".shop-item-hi").childNodes[0].textContent = `${storeId === "shree" ? state.products[id].hi : productsDefault[id].hi} · `;
      row.querySelector(".shop-item-en").textContent = storeId === "shree" ? product.en : productsDefault[id].en;
      row.querySelector(".stock-count").textContent = product.stock;
      row.querySelector(".shop-price").textContent = money(product.price);
    });
    document.getElementById("stock-update")?.addEventListener("click", () => {
      const product = productAt(storeId, "kurta");
      product.stock = Math.max(0, product.stock - 1);
      persist();
      document.querySelector('[data-shop-product="kurta"] .stock-count').textContent = product.stock;
      toast(`Sample stock updated: ${product.stock} cotton kurtas left.`);
    });
  }

  const query = document.getElementById("q");
  if (query) {
    const cards = [...document.querySelectorAll("[data-search-card]")];
    const results = document.getElementById("search-results");
    const summary = document.getElementById("search-summary");
    const stockOnly = document.getElementById("stock-filter");
    const sortSelect = document.getElementById("sort-offers");
    const aliases = {
      kurta: ["kurta", "कुर्ता", "सूती", "cotton"],
      shirt: ["shirt", "शर्ट", "formal"],
      bedsheet: ["bedsheet", "चादर", "sheet"],
      dupatta: ["dupatta", "दुपट्टा", "scarf"]
    };
    const detectProduct = (text) => Object.entries(aliases).find(([id, words]) =>
      words.some((word) => text.includes(word)) ||
      text.includes(state.products[id].hi.toLocaleLowerCase()) ||
      text.includes(state.products[id].en.toLocaleLowerCase())
    )?.[0] || null;
    const storeMatch = (card, text) => `${stores[card.dataset.storeId].hi} ${stores[card.dataset.storeId].en}`.toLocaleLowerCase().includes(text);
    const renderSearch = () => {
      const text = query.value.trim().toLocaleLowerCase();
      const productId = detectProduct(text) || state.selectedProduct || "kurta";
      const productInfo = state.products[productId];
      const isStoreSearch = text && !detectProduct(text);
      let visibleCards = cards.filter((card) => {
        const storeId = card.dataset.storeId;
        const offer = productAt(storeId, productId);
        const textMatches = !isStoreSearch || storeMatch(card, text);
        return textMatches && (!stockOnly.checked || offer.stock > 0);
      });
      if (sortSelect.value === "distance") visibleCards.sort((a, b) => Number(a.dataset.distance) - Number(b.dataset.distance));
      else visibleCards.sort((a, b) => productAt(a.dataset.storeId, productId).price - productAt(b.dataset.storeId, productId).price);
      cards.forEach((card) => { card.hidden = true; card.style.display = "none"; });
      visibleCards.forEach((card) => {
        const storeId = card.dataset.storeId;
        const offer = productAt(storeId, productId);
        card.hidden = false;
        card.style.display = "flex";
        card.querySelector(".offer-price").textContent = money(offer.price);
        card.querySelector(".offer-stock").textContent = offer.stock ? `${offer.stock} in stock` : "Out of stock";
        card.querySelector(".offer-item").textContent = `${productInfo.hi} · ${productInfo.en}`;
        card.querySelector(".shop-distance").textContent = `${stores[storeId].en} · ${stores[storeId].distance} km`;
        card.querySelector(".store-name").textContent = stores[storeId].hi;
        card.querySelector(".store-hours").textContent = `Open till ${stores[storeId].closing}`;
        card.onclick = () => {
          state.selectedStore = storeId;
          state.selectedProduct = productId;
          persist();
        };
        results.append(card);
      });
      state.selectedProduct = productId;
      persist();
      summary.textContent = visibleCards.length
        ? `${visibleCards.length} ${visibleCards.length === 1 ? "shop" : "shops"} · ${productInfo.en} · ${sortSelect.value === "price" ? "lowest price first" : "nearest first"}`
        : "No matching sample shops. Try kurta, shirt, bedsheet, dupatta, or a shop name.";
    };
    query.addEventListener("input", renderSearch);
    stockOnly.addEventListener("change", renderSearch);
    sortSelect.addEventListener("change", renderSearch);
    document.getElementById("voice-search")?.addEventListener("click", () => {
      const choices = ["सूती कुर्ता", "formal shirt", "double bedsheet", "दुपट्टा"];
      const next = ((Number(sessionStorage.getItem("nukkad-voice-index") ?? -1) + 1) % choices.length + choices.length) % choices.length;
      sessionStorage.setItem("nukkad-voice-index", String(next));
      query.value = choices[next];
      renderSearch();
      toast(`Sample voice search: ${choices[next]}`);
    });
    renderSearch();
  }

  const shareButton = document.getElementById("share-record");
  if (shareButton) {
    const renderConsent = () => {
      document.getElementById("passport-consent-status").textContent = state.consent
        ? "Consent on · sample records selected by the shopkeeper"
        : "Consent status: not shared";
      shareButton.textContent = state.consent ? "Withdraw sample sharing consent" : "Choose to share sample records";
    };
    renderConsent();
    shareButton.addEventListener("click", () => {
      state.consent = !state.consent;
      persist();
      renderConsent();
      toast(state.consent ? "Sample consent saved on this device only." : "Sample consent withdrawn.");
    });
  }
})();
