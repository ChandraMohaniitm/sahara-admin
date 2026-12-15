import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  Handshake,
  Users,
  ArrowUpRight,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  X,
  SlidersHorizontal,
  ArrowDownUp,
  MapPin,
  Globe,
  Eye,
} from "lucide-react";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/caveat/wght.css";
import "./style.css";

const tabs = ["Events", "Collaborations", "Team"];
const icons = [CalendarDays, Handshake, Users];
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
function App() {
  const [data, setData] = useState(
    () => JSON.parse(localStorage.getItem(key)) || samples,
  );
  const [tab, setTab] = useState(0),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All statuses"),
    [sort, setSort] = useState("Sort by"),
    [page, setPage] = useState(0);
  const [item, setItem] = useState(null),
    [mode, setMode] = useState(""),
    [error, setError] = useState("");
  const dialog = useRef();
  const singular = ["event", "collaboration", "member"][tab],
    title = tabs[tab],
    noun = tab === 2 ? "team members" : title.toLowerCase();
  const labels = [
    ["Event name", "Date", "Location"],
    ["Organization", "Focus area", "Location"],
    ["Member name", "Role", "Team"],
  ][tab];
  const rows = data[tab].filter(
    (r) =>
      (filter === "All statuses" || r.status === filter) &&
      [r.name, r.detail, r.place]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "Name A–Z") rows.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Name Z–A") rows.sort((a, b) => b.name.localeCompare(a.name));
  if (sort === "Newest first" || sort === "Oldest first")
    rows.sort(
      (a, b) =>
        a.detail.localeCompare(b.detail) * (sort === "Newest first" ? -1 : 1),
    );
  function reset() {
    setQuery("");
    setFilter("All statuses");
    setSort("Sort by");
    setPage(0);
  }
  function open(action, row) {
    setError("");
    setMode(action);
    setItem(
      row || { name: "", detail: "", place: "", status: "Draft", image: "" },
    );
    dialog.current.showModal();
  }
  function save(e) {
    e.preventDefault();
    if (mode === "Preview") return;
    const group = data[tab];
    const next =
      mode === "Delete"
        ? group.filter((r) => r.id !== item.id)
        : mode === "Add"
          ? [{ ...item, id: Date.now() }, ...group]
          : group.map((r) => (r.id === item.id ? item : r));
    const updated = data.map((g, i) => (i === tab ? next : g));
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      return setError(
        "Browser storage is full or unavailable. Try a smaller image.",
      );
    }
    setData(updated);
    dialog.current.close();
    if (mode === "Add") reset();
    else if (
      rows.length === page * 5 + 1 &&
      page &&
      (mode === "Delete" ||
        (filter !== "All statuses" && filter !== item.status))
    )
      setPage(page - 1);
  }
  function dropdown(value, update, options, Icon, label) {
    return (
      <label className="select">
        <Icon size={17} />
        {value}
        <ChevronDown size={15} />
        <select
          aria-label={label}
          value={value}
          onChange={(e) => {
            update(e.target.value);
            setPage(0);
          }}
        >
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between flex-wrap">
          <div className="flex items-center gap-2">
            <img width="54" src="/logo.png" alt="" />
            <div className="brand">
              SAHARA
              <small>
                Social Welfare Society
                <br />
                IIT Madras BS Degree
              </small>
            </div>
          </div>
          <nav className="flex">
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => {
                    setTab(i);
                    reset();
                  }}
                >
                  <Icon size={18} />
                  {t}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-5">
            <a
              href="https://sahara.iitmbs.org/"
              target="_blank"
              rel="noreferrer"
            >
              View website <ArrowUpRight size={17} />
            </a>
            <b className="avatar" title="Admin">
              A
            </b>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="banner">
          <div className="art" />
          <div className="relative">
            <div className="hand">Admin Portal</div>
            <h1>
              Manage <em>{tab === 2 ? "team" : noun}</em>
            </h1>
            <button className="primary" onClick={() => open("Add")}>
              <Plus size={19} />
              Add {singular}
            </button>
          </div>
        </section>
        <div className="tools flex items-center gap-3 flex-wrap">
          <h2>
            All {noun} <span>{data[tab].length}</span>
          </h2>
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              placeholder={"Search " + noun + "..."}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
          </label>
          {dropdown(
            filter,
            setFilter,
            ["All statuses", "Published", "Draft"],
            SlidersHorizontal,
            "Filter by status",
          )}
          {dropdown(
            sort,
            setSort,
            [
              "Sort by",
              ...(!tab ? ["Newest first", "Oldest first"] : []),
              "Name A–Z",
              "Name Z–A",
            ],
            ArrowDownUp,
            "Sort records",
          )}
        </div>
        <section className="panel">
          <div className="row heading">
            {[...labels, "Status", "Actions"].map((x) => (
              <div key={x}>{x}</div>
            ))}
          </div>
          {rows.slice(page * 5, page * 5 + 5).map((r) => (
            <div className="row" key={r.id}>
              <button className="record" onClick={() => open("Preview", r)}>
                {r.image ? (
                  <img className={tab ? "portrait" : ""} src={r.image} alt="" />
                ) : (
                  <b className="avatar">{r.name[0]}</b>
                )}
                {r.name}
              </button>
              <div>
                {!tab && <CalendarDays size={16} />}
                {tab
                  ? r.detail
                  : new Date(r.detail + "T12:00").toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
              </div>
              <div>
                {tab !== 2 &&
                  (r.place.toLowerCase() === "online" ? (
                    <Globe size={16} />
                  ) : (
                    <MapPin size={16} />
                  ))}
                {r.place}
              </div>
              <div>
                <span className={"badge " + r.status}>{r.status}</span>
              </div>
              <div className="actions">
                {[
                  [Eye, "Preview"],
                  [Pencil, "Edit"],
                  [Trash2, "Delete"],
                ].map(([Icon, m]) => (
                  <button
                    key={m}
                    title={m + " " + r.name}
                    aria-label={m + " " + r.name}
                    onClick={() => open(m, r)}
                  >
                    <Icon size={17} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!rows.length && (
            <div className="p-10 text-center">
              No matching {noun}. <button onClick={reset}>Clear filters</button>
            </div>
          )}
          <footer className="flex items-center justify-between">
            <span>
              Showing {rows.length ? page * 5 + 1 : 0}–
              {Math.min(rows.length, page * 5 + 5)} of {rows.length} {noun}
            </span>
            <div className="flex gap-2">
              <button
                disabled={!page}
                aria-label="Previous"
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.ceil(rows.length / 5) }, (_, i) => (
                <button
                  key={i}
                  aria-current={i === page ? "page" : undefined}
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={page * 5 + 5 >= rows.length}
                aria-label="Next"
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </footer>
        </section>
      </main>
      <dialog ref={dialog} aria-labelledby="modal-title">
        {item && (
          <form onSubmit={save} className="grid gap-4">
            <div className="flex justify-between">
              <h2 id="modal-title">
                {mode} {singular}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => dialog.current.close()}
              >
                <X />
              </button>
            </div>
            {mode === "Delete" ? (
              <p>
                Delete <strong>{item.name}</strong>? This cannot be undone.
              </p>
            ) : mode === "Preview" ? (
              <>
                {item.image && (
                  <img
                    className="max-h-64 mx-auto rounded-xl"
                    src={item.image}
                    alt=""
                  />
                )}
                <h2>{item.name}</h2>
                <p>
                  {item.detail} · {item.place} · {item.status}
                </p>
                <p className="whitespace-pre-wrap">{item.description}</p>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noreferrer">
                    Open link <ArrowUpRight />
                  </a>
                )}
              </>
            ) : (
              <>
                {["name", "detail", "place", "description", "link"].map(
                  (k, i) => {
                    const Field = i === 3 ? "textarea" : "input";
                    return (
                      <label key={k}>
                        {labels[i] ||
                          (i === 3 ? "Description" : "Website or profile URL")}
                        <Field
                          type={
                            i === 1 && !tab ? "date" : i === 4 ? "url" : "text"
                          }
                          pattern={i === 4 ? "https?://.+" : ".*\\S.*"}
                          required={i < 3}
                          value={item[k] || ""}
                          onChange={(e) =>
                            setItem({ ...item, [k]: e.target.value })
                          }
                        />
                      </label>
                    );
                  },
                )}
                <label>
                  Image
                  <input
                    type="file"
                    accept="image/*"
                    key={mode + item.id + Boolean(item.image)}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        setItem((old) => ({ ...old, image: reader.result }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {item.image && (
                  <button
                    type="button"
                    onClick={() => setItem({ ...item, image: "" })}
                  >
                    <img width="48" src={item.image} alt="" /> Remove image
                  </button>
                )}
                <label>
                  Status
                  <select
                    value={item.status}
                    onChange={(e) =>
                      setItem({ ...item, status: e.target.value })
                    }
                  >
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="flex justify-end gap-5">
              <button type="button" onClick={() => dialog.current.close()}>
                Cancel
              </button>
              {mode === "Preview" ? (
                <button
                  key="preview"
                  type="button"
                  className="primary"
                  onClick={() => setMode("Edit")}
                >
                  Edit {singular}
                </button>
              ) : (
                <button className="primary">
                  {mode === "Edit" ? "Save changes" : mode + " " + singular}
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
