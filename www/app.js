const STORAGE_KEY = "parkpin_saved_car_v1";
const HISTORY_KEY = "parkpin_history_v1";

const els = {
  emptyState: document.getElementById("empty-state"),
  savedState: document.getElementById("saved-state"),
  statusPill: document.getElementById("status-pill"),
  saveCarBtn: document.getElementById("save-car-btn"),
  demoSaveBtn: document.getElementById("demo-save-btn"),
  clearCarBtn: document.getElementById("clear-car-btn"),
  parkedAgo: document.getElementById("parked-ago"),
  addressText: document.getElementById("address-text"),
  refreshAddrBtn: document.getElementById("refresh-addr-btn"),
  coordsText: document.getElementById("coords-text"),
  accuracyText: document.getElementById("accuracy-text"),
  findCarBtn: document.getElementById("find-car-btn"),
  zonePills: document.getElementById("zone-pills"),
  noteInput: document.getElementById("note-input"),
  timerPills: document.getElementById("timer-pills"),
  timerDisplay: document.getElementById("timer-display"),
  clearTimerBtn: document.getElementById("clear-timer-btn"),
  photoInput: document.getElementById("photo-input"),
  photoPreview: document.getElementById("photo-preview"),
  removePhotoBtn: document.getElementById("remove-photo-btn"),
  historySection: document.getElementById("history-section"),
  historyList: document.getElementById("history-list"),
  clearHistoryBtn: document.getElementById("clear-history-btn"),
  toast: document.getElementById("toast"),
};

let state = loadState();
let historyItems = loadHistory();
let tickInterval = null;

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  historyItems = list.slice(0, 20);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(historyItems));
}

function archiveToHistory(spot) {
  if (!spot) return;
  const entry = {
    id: `${spot.timestamp}-${Math.random().toString(36).slice(2, 6)}`,
    lat: spot.lat,
    lng: spot.lng,
    address: spot.address || `${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`,
    zone: spot.zone || "",
    note: spot.note || "",
    timestamp: spot.timestamp,
  };
  saveHistory([entry, ...historyItems]);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(next) {
  state = next;
  if (state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  render();
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.add("hidden"), 2800);
}

function formatAgo(timestamp) {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "Parked just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `Parked ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `Parked ${hrs}h ${remMins}m ago`;
}

function formatCountdown(endTime) {
  const diff = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
  const hrs = Math.floor(diff / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  if (diff === 0) return "Expired!";
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function renderHistory() {
  if (!historyItems.length) {
    els.historySection.classList.add("hidden");
    els.historyList.innerHTML = "";
    return;
  }

  els.historySection.classList.remove("hidden");
  els.historyList.innerHTML = "";

  historyItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const info = document.createElement("div");
    info.className = "history-info";

    const addr = document.createElement("div");
    addr.className = "history-addr";
    addr.textContent = item.address;

    const dateStr = new Date(item.timestamp).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const extras = [item.zone, item.note].filter(Boolean).join(" • ");
    const meta = document.createElement("div");
    meta.className = "history-meta";
    meta.textContent = extras ? `${dateStr} • ${extras}` : dateStr;

    info.append(addr, meta);

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "history-map-btn";
    mapBtn.textContent = "Map";
    mapBtn.addEventListener("click", () => openInMapChooser(item.lat, item.lng, item.address));

    li.append(info, mapBtn);
    els.historyList.appendChild(li);
  });
}

function render() {
  clearInterval(tickInterval);
  renderHistory();

  if (!state) {
    els.emptyState.classList.remove("hidden");
    els.savedState.classList.add("hidden");
    els.statusPill.textContent = "No car saved";
    els.statusPill.className = "status-pill status-idle";
    return;
  }

  els.emptyState.classList.add("hidden");
  els.savedState.classList.remove("hidden");
  els.statusPill.textContent = "Car Saved";
  els.statusPill.className = "status-pill status-parked";

  const lat = state.lat.toFixed(6);
  const lng = state.lng.toFixed(6);
  els.coordsText.textContent = `${lat}, ${lng}`;
  els.accuracyText.textContent = state.accuracy ? `±${Math.round(state.accuracy)}m` : "Demo";

  if (state.address) {
    els.addressText.textContent = state.address;
    els.refreshAddrBtn.classList.add("hidden");
  } else if (state.addressStatus === "loading") {
    els.addressText.textContent = "Looking up street & building...";
    els.refreshAddrBtn.classList.add("hidden");
  } else {
    els.addressText.textContent = "Address unavailable (offline or blocked)";
    els.refreshAddrBtn.classList.remove("hidden");
  }

  els.noteInput.value = state.note || "";

  // Zone pills
  els.zonePills.querySelectorAll(".zone-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.zone === state.zone);
  });

  // Photo
  if (state.photo) {
    els.photoPreview.src = state.photo;
    els.photoPreview.classList.remove("hidden");
    els.removePhotoBtn.classList.remove("hidden");
  } else {
    els.photoPreview.classList.add("hidden");
    els.removePhotoBtn.classList.add("hidden");
  }

  // Timer & relative time
  const updateDynamicText = () => {
    if (!state) return;
    els.parkedAgo.textContent = formatAgo(state.timestamp);
    if (state.timerEnd) {
      els.timerDisplay.textContent = formatCountdown(state.timerEnd);
      els.timerDisplay.classList.remove("hidden");
      els.clearTimerBtn.classList.remove("hidden");
    } else {
      els.timerDisplay.classList.add("hidden");
      els.clearTimerBtn.classList.add("hidden");
    }
  };

  updateDynamicText();
  tickInterval = setInterval(updateDynamicText, 1000);
}

async function lookupAddress(lat, lng) {
  if (!state) return;
  saveState({ ...state, addressStatus: "loading" });

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Lookup failed");
    const data = await res.json();
    const a = data.address || {};

    const road = a.road || a.pedestrian || a.footway || a.street || "";
    const num = a.house_number || "";
    const area = a.suburb || a.neighbourhood || a.city || a.town || a.village || "";

    const streetPart = [num, road].filter(Boolean).join(" ").trim();
    const formatted =
      [streetPart, area].filter(Boolean).join(", ") ||
      data.display_name ||
      "Unknown street";

    if (state) {
      saveState({ ...state, address: formatted, addressStatus: "done" });
    }
  } catch {
    if (state) {
      saveState({ ...state, address: null, addressStatus: "error" });
    }
  }
}

// Save My Car (native Capacitor Geolocation on Android, or browser GPS)
els.saveCarBtn.addEventListener("click", async () => {
  const capGeo = window.Capacitor?.Plugins?.Geolocation;

  if (!capGeo && !navigator.geolocation) {
    showToast("GPS not supported. Try Demo Location.");
    return;
  }

  els.saveCarBtn.disabled = true;
  els.saveCarBtn.innerHTML = `<span class="btn-icon">⏳</span><span>Locking GPS...</span>`;

  try {
    let coords;
    if (capGeo) {
      await capGeo.requestPermissions();
      const pos = await capGeo.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });
      coords = pos.coords;
    } else {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });
      coords = pos.coords;
    }

    saveState({
      lat: coords.latitude,
      lng: coords.longitude,
      accuracy: coords.accuracy,
      address: null,
      addressStatus: "loading",
      timestamp: Date.now(),
      zone: "",
      note: "",
      photo: null,
      timerEnd: null,
    });
    showToast("Car location saved!");
    lookupAddress(coords.latitude, coords.longitude);
  } catch (err) {
    const msg = err?.message || "Permission denied or GPS unavailable";
    showToast(`GPS error (${msg}). Try Demo Location below.`);
  } finally {
    els.saveCarBtn.disabled = false;
    els.saveCarBtn.innerHTML = `<span class="btn-icon">📍</span><span>Save My Car</span>`;
  }
});

// Demo location for desktop/testing without GPS
els.demoSaveBtn.addEventListener("click", () => {
  const lat = 37.774929;
  const lng = -122.419416;
  saveState({
    lat,
    lng,
    accuracy: null,
    address: null,
    addressStatus: "loading",
    timestamp: Date.now(),
    zone: "B1",
    note: "Near North Elevator, Pillar 4",
    photo: null,
    timerEnd: null,
  });
  showToast("Demo parking spot saved!");
  lookupAddress(lat, lng);
});

els.refreshAddrBtn.addEventListener("click", () => {
  if (!state) return;
  lookupAddress(state.lat, state.lng);
});

// Clear saved spot (archives to history)
els.clearCarBtn.addEventListener("click", () => {
  if (state) {
    archiveToHistory(state);
  }
  saveState(null);
  showToast("Spot moved to history");
});

// Clear all parking history
els.clearHistoryBtn.addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
  showToast("Parking history cleared");
});

async function openInMapChooser(lat, lng, label) {
  const mapChooser = window.Capacitor?.Plugins?.MapChooser;
  if (mapChooser) {
    try {
      await mapChooser.openMap({ lat, lng, label });
      return;
    } catch {
      // Fallback if no native map app responded
    }
  }
  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`,
    "_blank",
    "noopener"
  );
}

// Find My Car — opens native device map app chooser (Waze, Google Maps, HERE, etc.)
els.findCarBtn.addEventListener("click", () => {
  if (!state) return;
  const label = state.address ? `My Car (${state.address})` : "My Parked Car";
  openInMapChooser(state.lat, state.lng, label);
});

// Zone selection
els.zonePills.addEventListener("click", (e) => {
  const btn = e.target.closest(".zone-pill");
  if (!btn || !state) return;
  const nextZone = state.zone === btn.dataset.zone ? "" : btn.dataset.zone;
  saveState({ ...state, zone: nextZone });
});

// Note input
els.noteInput.addEventListener("input", () => {
  if (!state) return;
  state.note = els.noteInput.value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
});

// Timer pills
els.timerPills.addEventListener("click", (e) => {
  const btn = e.target.closest(".timer-pill");
  if (!btn || !state) return;
  if (btn.id === "clear-timer-btn") {
    saveState({ ...state, timerEnd: null });
    showToast("Timer turned off");
    return;
  }
  const mins = Number(btn.dataset.mins);
  saveState({ ...state, timerEnd: Date.now() + mins * 60 * 1000 });
  showToast(`Timer set for ${btn.textContent}`);
});

// Photo upload
els.photoInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file || !state) return;
  const reader = new FileReader();
  reader.onload = () => {
    saveState({ ...state, photo: reader.result });
    showToast("Spot photo saved");
  };
  reader.readAsDataURL(file);
});

els.removePhotoBtn.addEventListener("click", () => {
  if (!state) return;
  els.photoInput.value = "";
  saveState({ ...state, photo: null });
});

render();
