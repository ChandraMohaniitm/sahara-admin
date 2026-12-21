const samples = [
  [
    ["Project Warmth", "2026-12-21", "New Delhi", "16.jpeg"],
    ["Project Santa", "2026-12-25", "Chennai", "10.webp"],
    ["Project Udaan", "2026-11-14", "Bengaluru", "8.webp", "Draft"],
    ["International Yoga Day", "2026-06-21", "Online", "5.webp"],
    ["Patna Meetup", "2026-05-18", "Patna", "4.webp"],
    ["Project Sarthi", "2026-04-09", "Mumbai", "13.jpeg", "Draft"],
    ["Feed the Birds", "2026-02-12", "Chennai", "2.webp"],
    ["National Youth Day", "2026-01-12", "Online", "1.jpg"],
  ],
  [
    ["Bhumi", "Education", "Chennai", "01-bhumi.png"],
    ["Robin Hood Army", "Food distribution", "New Delhi", "02-robinhood.jpg"],
    [
      "Animal Aid Unlimited",
      "Animal welfare",
      "Udaipur",
      "04-aau.jpg",
      "Draft",
    ],
  ],
  [
    ["Aarav Sharma", "Secretary", "Leadership"],
    ["Diya Nair", "Coordinator", "Events"],
    ["Kabir Singh", "Designer", "Creative"],
    ["Isha Patel", "Web Admin", "WebOps"],
    ["Vikram Rao", "Volunteer", "Outreach", null, "Draft"],
  ],
].map((group) =>
  group.map(([name, detail, place, image, status = "Published"], id) => ({
    name,
    detail,
    place,
    image: image ? "/" + image : "",
    status,
    id,
  })),
);
const key = "sahara-demo-v1";

const $ = (selector) => document.querySelector(selector);
const sections = [
  ["events", "event", "Event name", "Date", "Location"],
  ["collaborations", "collaboration", "Organization", "Focus area", "Location"],
  ["team members", "member", "Member name", "Role", "Team"],
];
const search = $("input[type=search]"),
  filter = $("#filter"),
  sort = $("#sort"),
  dialog = $("#editor"),
  form = $("form"),
  content = $("#content");
let data = samples,
  tab = 0,
  page = 0;
try {
  data = JSON.parse(localStorage.getItem(key)) || samples;
} catch {
  console.warn("Saved records unavailable");
}
function element(tag, text, css) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (css) el.className = css;
  return el;
}
function icon(name, size = 17) {
  const img = element("img", null, "icon");
  img.src = "icons/" + name + ".svg";
  img.alt = "";
  img.width = size;
  return img;
}
function button(label, action, symbol) {
  const b = element("button", symbol ? null : label);
  b.type = "button";
  if (symbol) {
    b.append(icon(symbol));
    b.title = label;
    b.setAttribute("aria-label", label);
  }
  b.onclick = action;
  return b;
}
function photo(src) {
  const img = element("img");
  img.alt = "";
  img.src = src.startsWith("/") ? "public" + src : src;
  return img;
}
const drawer = $("#drawer");
const menu = $("#menu");
const sidebar = $(".sidebar");
const compact = matchMedia("(max-width: 1140px)");
const collapse = $("#collapse");
const workspace = $(".workspace");
function setCollapsed(closed) {
  workspace.classList.toggle("collapsed", closed);
  sidebar.inert = closed;
  collapse.setAttribute("aria-expanded", String(!closed));
  collapse.setAttribute("aria-label", closed ? "Expand sidebar" : "Collapse sidebar");
}
collapse.onclick = () => setCollapsed(!workspace.classList.contains("collapsed"));
$("#slide-close").onclick = () => drawer.close();

// A short delay lets the pointer cross the control without closing the menu.
for (const arrow of document.querySelectorAll(".slide-arrow")) {
  let timer;
  const cancel = () => clearTimeout(timer);
  arrow.onpointerenter = (event) => {
    if (event.pointerType !== "mouse" || workspace.classList.contains("collapsed")) return;
    timer = setTimeout(() => arrow.click(), 250);
  };
  arrow.onpointerleave = arrow.onpointerdown = cancel;
  arrow.addEventListener("click", cancel);
}
function positionSidebar() {
  drawer.close();
  setCollapsed(false);
  (compact.matches ? drawer : $("aside")).prepend(sidebar);
}
compact.addEventListener("change", positionSidebar);
positionSidebar();
menu.onclick = () => {
  drawer.showModal();
  menu.setAttribute("aria-expanded", "true");
};
drawer.onclose = () => menu.setAttribute("aria-expanded", "false");
$("#dismiss").onclick = () => drawer.close();
drawer.onclick = (event) => {
  if (event.clientX > drawer.getBoundingClientRect().right) drawer.close();
};
const tabs = document.querySelectorAll("nav button");
tabs.forEach((b, i) => {
  b.prepend(icon(["CalendarDays", "Handshake", "Users"][i], 18));
  b.onclick = () => {
    drawer.close();
    selectTab(i);
  };
});
function selectTab(i) {
  tab = i;
  tabs.forEach((b, j) =>
    i === j
      ? b.setAttribute("aria-current", "page")
      : b.removeAttribute("aria-current"),
  );
  const [plural, singular, ...labels] = sections[i];
  $("em").textContent = i === 2 ? "team" : plural;
  $("#add").replaceChildren(icon("Plus", 19), "Add " + singular);
  search.placeholder = "Search " + plural + "...";
  $(".heading").replaceChildren(
    ...[...labels, "Status", "Actions"].map((t) => element("div", t)),
  );
  sort.replaceChildren(
    ...[
      "Sort by",
      ...(i ? [] : ["Newest first", "Oldest first"]),
      "Name A–Z",
      "Name Z–A",
    ].map((t) => new Option(t)),
  );
  search.value = "";
  filter.selectedIndex = 0;
  refresh();
}
function refresh() {
  page = 0;
  render();
}
search.oninput = filter.onchange = sort.onchange = refresh;
$("#add").onclick = () => openRecord("Add", { status: "Draft" });
function detail(r) {
  return tab
    ? r.detail
    : new Date(r.detail + "T12:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}
function recordRow(r) {
  const row = element("div", null, "row");
  const name = button(r.name, () => openRecord("Preview", r));
  name.className = "record";
  const image = r.image ? photo(r.image) : element("b", r.name[0], "avatar");
  if (tab && r.image) image.className = "portrait";
  name.prepend(image);
  const info = element("div", detail(r)),
    place = element("div", r.place),
    status = element("div"),
    actions = element("div", null, "actions");
  if (!tab) info.prepend(icon("CalendarDays", 16));
  if (tab !== 2)
    place.prepend(
      icon(r.place.toLowerCase() === "online" ? "Globe" : "MapPin", 16),
    );
  status.append(element("span", r.status, "badge " + r.status));
  for (const [mode, symbol] of [
    ["Preview", "Eye"],
    ["Edit", "Pencil"],
    ["Delete", "Trash2"],
  ]) {
    actions.append(
      button(mode + " " + r.name, () => openRecord(mode, r), symbol),
    );
  }
  row.append(name, info, place, status, actions);
  return row;
}
function render() {
  const plural = sections[tab][0],
    group = data[tab],
    q = search.value.trim().toLowerCase();
  for (const control of [filter, sort])
    control.parentElement.querySelector("span").textContent = control.value;
  $("#count").replaceChildren(
    "All " + plural + " ",
    element("span", group.length),
  );
  const rows = group.filter(
    (r) =>
      (!filter.selectedIndex || r.status === filter.value) &&
      [r.name, r.detail, r.place].some((v) => v.toLowerCase().includes(q)),
  );
  if (sort.selectedIndex) {
    const field = sort.value.startsWith("Name") ? "name" : "detail";
    const direction = ["Newest first", "Name Z–A"].includes(sort.value)
      ? -1
      : 1;
    rows.sort((a, b) => direction * a[field].localeCompare(b[field]));
  }
  const pages = Math.ceil(rows.length / 5);
  page = Math.max(0, Math.min(page, pages - 1));
  const start = page * 5;
  $("#records").replaceChildren(...rows.slice(start, start + 5).map(recordRow));
  if (!rows.length) {
    const empty = element("div", "No matching " + plural + ". ", "empty");
    empty.append(button("Clear filters", () => selectTab(tab)));
    $("#records").append(empty);
  }
  $("footer span").textContent =
    "Showing " +
    (rows.length ? start + 1 : 0) +
    "–" +
    Math.min(start + 5, rows.length) +
    " of " +
    rows.length +
    " " +
    plural;
  const go = (i) => {
    page = i;
    render();
  };
  const prev = button("Previous", () => go(page - 1), "ChevronLeft"),
    next = button("Next", () => go(page + 1), "ChevronRight");
  prev.disabled = !page;
  next.disabled = page + 1 >= pages;
  const controls = $("footer div");
  controls.replaceChildren(prev);
  for (let i = 0; i < pages; i++) {
    const b = button(i + 1, () => go(i));
    if (i === page) b.setAttribute("aria-current", "page");
    controls.append(b);
  }
  controls.append(next);
}
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => dialog.close()));
function openRecord(mode, record) {
  const [, singular, ...labels] = sections[tab];
  const error = $("[role=alert]"),
    submit = $("form .primary");
  error.textContent = "";
  $("#title").textContent = mode + " " + singular;
  submit.textContent =
    mode === "Preview"
      ? "Edit " + singular
      : mode === "Edit"
        ? "Save changes"
        : mode + " " + singular;
  content.replaceChildren();
  let image = record.image || "";
  if (mode === "Delete") {
    content.append(
      element("p", "Delete " + record.name + "? This cannot be undone."),
    );
  } else if (mode === "Preview") {
    if (image) content.append(photo(image));
    content.append(
      element("h2", record.name),
      element("p", [detail(record), record.place, record.status].join(" · ")),
      element("p", record.description),
    );
    if (/^https?:\/\//i.test(record.link)) {
      const link = element("a", "Open link");
      link.href = record.link;
      link.target = "_blank";
      link.rel = "noreferrer";
      content.append(link);
    }
  } else {
    function field(title, name, type, required = false) {
      const label = element("label", title);
      const input = element(
        ["textarea", "select"].includes(type) ? type : "input",
      );
      if (input.tagName === "INPUT") input.type = type;
      input.name = name;
      input.required = required;
      if (type === "text") input.pattern = ".*\\S.*";
      if (type === "url") input.pattern = "https?://.+";
      if (type === "select")
        input.append(new Option("Draft"), new Option("Published"));
      if (type !== "file") input.value = record[name] || "";
      label.append(input);
      content.append(label);
      return input;
    }
    field(labels[0], "name", "text", true);
    field(labels[1], "detail", tab ? "text" : "date", true);
    field(labels[2], "place", "text", true);
    field("Description", "description", "textarea");
    field("Website or profile URL", "link", "url");
    const file = field("Image", "upload", "file");
    file.accept = "image/*";
    const holder = element("div");
    content.append(holder);
    function showImage(src) {
      holder.replaceChildren();
      if (!src) return;
      const remove = button("Remove image", () => {
        image = "";
        file.value = "";
        showImage("");
      });
      const thumb = photo(src);
      thumb.width = 48;
      remove.prepend(thumb);
      holder.append(remove);
    }
    showImage(image);
    file.onchange = () => {
      const selected = file.files[0];
      if (!selected) return showImage(image);
      const reader = new FileReader();
      reader.onload = () => {
        if (selected === file.files[0]) showImage(reader.result);
      };
      reader.readAsDataURL(selected);
    };
    field("Status", "status", "select");
  }
  form.onsubmit = async function save(e) {
    e.preventDefault();
    if (mode === "Preview") return openRecord("Edit", record);
    const group = data[tab];
    let updated;
    if (mode === "Delete") updated = group.filter((r) => r.id !== record.id);
    else {
      const { upload, ...values } = Object.fromEntries(new FormData(form));
      if (upload.size) {
        try {
          image = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(upload);
          });
        } catch {
          return (error.textContent = "Unable to read image.");
        }
        if (!dialog.open || form.onsubmit !== save) return;
      }
      const item = { ...record, ...values, image, id: record.id ?? Date.now() };
      updated =
        mode === "Add"
          ? [item, ...group]
          : group.map((r) => (r.id === record.id ? item : r));
    }
    const next = data.map((group, i) => (i === tab ? updated : group));
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return (error.textContent =
        "Browser storage is full or unavailable. Try a smaller image.");
    }
    data = next;
    dialog.close();
    if (mode === "Add") selectTab(tab);
    else render();
  };
  if (!dialog.open) dialog.showModal();
}
selectTab(0);
