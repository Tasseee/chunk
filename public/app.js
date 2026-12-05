const $ = (selector) => document.querySelector(selector);
const types = ["cache", "point", "signal"];
let objects = [];
let boxScale = 1;

function generate() {
  objects = Array.from({ length: 9 }, (_, i) => ({
    type: types[i % types.length],
    x: 13 + Math.random() * 74,
    y: 12 + Math.random() * 76,
    distance: Math.round(35 + Math.random() * 430),
    id: i + 1
  }));
  render();
  log("GENERATED", "Nine simulated markers placed.");
}

function render() {
  const host = $("#markers");
  const maxRange = Number($("#range").value);
  const visible = objects.filter((object) => object.distance <= maxRange);

  host.replaceChildren();
  visible.forEach((object, index) => {
    const marker = document.createElement("i");
    marker.className = "marker " + object.type;
    marker.style.left = object.x + "%";
    marker.style.top = object.y + "%";
    marker.style.animationDelay = (index * 0.11) + "s";
    marker.title = object.type === "cache"
      ? "Demo-Truhe · " + object.distance + " m"
      : (object.type === "point" ? "Demo-Punkt" : "Demo-Signal") + " · " + object.distance + " m";

    if (object.type === "cache") {
      const box = document.createElement("span");
      box.className = "chest-box";
      box.style.width = (92 * boxScale) + "px";
      box.style.height = (62 * boxScale) + "px";

      const label = document.createElement("span");
      label.className = "chest-label";
      label.textContent = "✦ CHEST · DEMO";

      const distance = document.createElement("span");
      distance.className = "chest-distance";
      distance.textContent = object.distance + "m";

      box.append(label, distance);
      marker.append(box);
    }
    host.append(marker);
  });

  types.forEach((type) => {
    const checkbox = document.querySelector('[data-layer="' + type + '"]');
    host.querySelectorAll(".marker." + type).forEach((marker) => {
      marker.hidden = !checkbox.checked;
    });
  });

  const activeLayers = types.filter((type) =>
    document.querySelector('[data-layer="' + type + '"]').checked
  ).length;

  const displayedCount = visible.filter((object) =>
    document.querySelector('[data-layer="' + object.type + '"]').checked
  ).length;
  $("#count").textContent = String(displayedCount).padStart(2, "0");
  $("#layers").textContent = String(activeLayers).padStart(2, "0");
  $("#rangeStat").textContent = maxRange + " m";
  $("#rangeCaption").textContent = maxRange + " M";
  $("#rangeValue").textContent = maxRange + " m";
  $("#rangeRing").style.width = (maxRange / 500 * 88) + "%";
}

function log(tag, message) {
  const feed = $("#events");
  const entry = document.createElement("p");
  const label = document.createElement("b");
  const text = document.createElement("span");
  const time = document.createElement("time");

  label.textContent = tag;
  text.textContent = message;
  time.textContent = new Date().toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  entry.append(label, text, time);
  feed.prepend(entry);

  while (feed.children.length > 8) {
    feed.lastElementChild.remove();
  }
}

function updateBoxScale(value) {
  boxScale = Number(value) / 100;
  $("#scaleValue").textContent = value + "%";
  document.querySelectorAll(".chest-box").forEach((box) => {
    box.style.width = (92 * boxScale) + "px";
    box.style.height = (62 * boxScale) + "px";
  });
}

document.querySelectorAll("[data-layer]").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    render();
    log("LAYER", checkbox.dataset.layer + (checkbox.checked ? " enabled." : " hidden."));
  });
});

$("#range").addEventListener("input", render);
$("#range").addEventListener("change", () => {
  log("RANGE", "Demo radius set to " + $("#range").value + " m.");
});

$("#scale").addEventListener("input", (event) => {
  updateBoxScale(event.target.value);
});

$("#motionToggle").addEventListener("change", (event) => {
  $("#radar").classList.toggle("paused", !event.target.checked);
  log("ANIMATION", event.target.checked ? "Radar animations enabled." : "Radar animations paused.");
});

$("#refresh").addEventListener("click", generate);

$("#reset").addEventListener("click", () => {
  document.querySelectorAll("[data-layer]").forEach((checkbox) => {
    checkbox.checked = true;
  });
  $("#range").value = 250;
  $("#scale").value = 100;
  $("#motionToggle").checked = true;
  updateBoxScale(100);
  $("#radar").classList.remove("paused");
  render();
  log("RESET", "Default visual settings restored.");
});

$("#clear").addEventListener("click", () => {
  $("#events").replaceChildren();
  log("LOG", "Event log cleared.");
});

function navigate(target, button) {
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  document.querySelectorAll(".nav").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
}

$("#navMap").addEventListener("click", (event) => {
  navigate($("#radar"), event.currentTarget);
});
$("#navSettings").addEventListener("click", (event) => {
  navigate($(".controls"), event.currentTarget);
});
document.querySelector(".side .nav").addEventListener("click", (event) => {
  navigate($("header"), event.currentTarget);
});

generate();
log("READY", "Sandbox initialized. All positions are simulated.");
