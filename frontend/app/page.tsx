"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Manrope } from "next/font/google";
import { Check, Circle, CircleCheck, Clock, LayoutGrid, LogOut, Plus } from "lucide-react";
import TaskForm from "../components/TaskForm";
import { api } from "../lib/api";
import { STATUS_LABEL, type Status, type Task, type TaskInput, type User } from "../lib/types";
import ChatWidget from "../components/ChatWidget";

const font = Manrope({ subsets: ["latin"] });
const STATUSES = Object.keys(STATUS_LABEL) as Status[];
const COLOR: Record<Status, string> = { todo: "bg-[#7460f5]", in_progress: "bg-[#f59e0b]", done: "bg-[#22a95a]" };
const CARD = ["bg-[#1563ff]", "bg-[#111113]", "bg-[#ff5a36]"];
const MENU = [
  { value: "all", label: "Dashboard", Icon: LayoutGrid },
  { value: "todo", label: "Todo", Icon: Circle },
  { value: "in_progress", label: "In Progress", Icon: Clock },
  { value: "done", label: "Done", Icon: CircleCheck },
] as const;

const format = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString("id-ID", options);

export default function HomePage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState(0);
  const [today, setToday] = useState("");
  const [week, setWeek] = useState(0);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [person, setPerson] = useState<number | null>(null);
  const [tab, setTab] = useState<"all" | "open" | "done">("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    Promise.all([api("/tasks"), api("/users")])
      .then(([taskData, userData]) => {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        setUserId(Number(JSON.parse(atob(payload)).sub));
        setTasks(taskData);
        setUsers(userData);
        setToday(new Date().toLocaleDateString("en-CA"));
      })
      .catch((err) => setError(err.message));
  }, [router]);

  async function run(path: string, options: RequestInit) {
    setError("");
    try {
      await api(path, options);
      setTasks(await api("/tasks"));
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  }

  const setStatus = (id: number, status: string) =>
    run(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });

  function openForm(task: Task | null) {
    setError("");
    setEditing(task);
    setOpen(true);
  }

  async function save(data: TaskInput) {
    const saved = await run(editing ? `/tasks/${editing.id}` : "/tasks", {
      method: editing ? "PUT" : "POST",
      body: JSON.stringify(data),
    });
    if (saved) setOpen(false);
    return saved;
  }

  function remove(task: Task) {
    if (confirm(`Hapus task "${task.title}"?`)) run(`/tasks/${task.id}`, { method: "DELETE" });
  }

  function logout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  const me = users.find((u) => u.id === userId)?.name ?? "";
  const days = today
    ? Array.from({ length: 7 }, (_, i) => {
        const date = new Date(`${today}T00:00`);
        date.setDate(date.getDate() + week * 7 + i - 2);
        return date;
      })
    : [];
  const visible = tasks.filter(
    (t) =>
      (filter === "all" || t.status === filter) &&
      (person === null || t.assignee_id === person) &&
      t.title.toLowerCase().includes(search.toLowerCase())
  );
  const dueToday = tasks.filter((t) => t.deadline === today);
  const panel = dueToday.filter((t) => tab === "all" || (t.status === "done") === (tab === "done"));

  return (
    <div className={`${font.className} min-h-screen bg-[#e4effb] p-4 text-neutral-900 [color-scheme:light]`}>
      <div className="grid min-h-[calc(100vh-2rem)] overflow-hidden rounded-3xl bg-white lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
        <nav className="flex flex-col gap-1 border-neutral-100 p-4 lg:border-r">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1563ff] font-bold text-white">{me[0]}</span>
            <div>
              <p className="font-bold">{me}</p>
              <p className="text-xs text-neutral-400">MoonTask</p>
            </div>
          </div>
          {MENU.map(({ value, label, Icon }) => (
            <button key={value} onClick={() => { setFilter(value); setPerson(null); }}
              className={`flex items-center gap-3 rounded-xl p-3 text-sm ${filter === value ? "bg-[#e4effb] font-bold text-[#1563ff]" : "text-neutral-500"}`}>
              <Icon size={18} /> {label}
            </button>
          ))}
          <button onClick={logout} className="flex items-center gap-3 rounded-xl p-3 text-sm text-neutral-500 lg:mt-auto">
            <LogOut size={18} /> Keluar
          </button>
        </nav>

        <main className="min-w-0 space-y-6 bg-neutral-50 p-5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari task..."
            className="w-full rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm" />
          {error && !open && <p className="text-sm text-red-600">{error}</p>}

          <section>
            <h2 className="mb-3 font-extrabold">Tim</h2>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {users.map((u, i) => {
                const mine = tasks.filter((t) => t.assignee_id === u.id);
                const percent = mine.length ? Math.round((mine.filter((t) => t.status === "done").length / mine.length) * 100) : 0;
                return (
                  <button key={u.id} onClick={() => setPerson(person === u.id ? null : u.id)}
                    className={`min-w-48 flex-1 rounded-2xl p-4 text-left text-white ${CARD[i % CARD.length]} ${person === u.id ? "ring-4 ring-[#1563ff]/40" : ""}`}>
                    <p className="text-lg font-bold">{u.name}</p>
                    <p className="text-xs opacity-70">{mine.length} task</p>
                    <p className="mt-4 flex justify-between text-xs"><span>Progress</span><span>{percent}%</span></p>
                    <div className="mt-1 h-1.5 rounded-full bg-white/30">
                      <div className="h-1.5 rounded-full bg-white" style={{ width: `${percent}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <h2 className="text-base font-extrabold">Kalender deadline</h2>
              <div className="flex gap-3">
                <button onClick={() => setWeek(week - 1)} aria-label="Minggu sebelumnya">‹</button>
                <button onClick={() => setWeek(0)}>Hari ini</button>
                <button onClick={() => setWeek(week + 1)} aria-label="Minggu berikutnya">›</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="grid min-w-[36rem] grid-cols-7 gap-2">
                {days.map((date) => {
                  const key = date.toLocaleDateString("en-CA");
                  return (
                    <div key={key} className="min-h-32 space-y-1 border-l border-neutral-100 px-1">
                      <p className={`text-center text-xs ${key === today ? "font-bold text-[#1563ff]" : "text-neutral-400"}`}>
                        {format(date, { weekday: "short" })}<br />{format(date, { day: "numeric", month: "short" })}
                      </p>
                      {tasks.filter((t) => t.deadline === key).map((t) => (
                        <button key={t.id} onClick={() => openForm(t)} title={t.title}
                          className={`block w-full truncate rounded-lg px-2 py-1 text-left text-xs text-white ${COLOR[t.status]}`}>
                          {t.title}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4">
            <h2 className="font-extrabold">{filter === "all" ? "Semua task" : STATUS_LABEL[filter]}</h2>
            {visible.length === 0 && <p className="py-4 text-sm text-neutral-500">Tidak ada task di sini.</p>}
            <ul className="divide-y divide-neutral-100">
              {visible.map((task) => (
                <li key={task.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-40 flex-1">
                    <p className="font-bold">{task.title}</p>
                    <p className="text-sm text-neutral-500">{task.description}</p>
                    <p className="text-xs text-neutral-400">{task.assignee?.name ?? "Tanpa assignee"}, deadline {task.deadline}</p>
                  </div>
                  <select value={task.status} aria-label={`Status ${task.title}`} onChange={(e) => setStatus(task.id, e.target.value)}
                    className={`rounded-full px-3 py-1 text-sm text-white ${COLOR[task.status]}`}>
                    {STATUSES.map((s) => <option key={s} value={s} className="bg-white text-black">{STATUS_LABEL[s]}</option>)}
                  </select>
                  <button onClick={() => openForm(task)} className="text-sm font-bold">Edit</button>
                  <button onClick={() => remove(task)} className="text-sm font-bold text-red-600">Hapus</button>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <aside className="space-y-4 border-neutral-100 p-4 lg:border-l">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-extrabold">Task hari ini</h2>
              <p className="text-xs text-neutral-400">{today && format(new Date(`${today}T00:00`), { weekday: "long", day: "numeric", month: "long" })}</p>
            </div>
            <button onClick={() => openForm(null)} className="flex items-center gap-1 rounded-lg bg-[#e4effb] px-3 py-2 text-xs font-bold text-[#1563ff]">
              <Plus size={14} /> Task baru
            </button>
          </div>
          <div className="flex gap-4 text-sm">
            {([["all", "Semua"], ["open", "Belum"], ["done", "Selesai"]] as const).map(([value, label]) => (
              <button key={value} onClick={() => setTab(value)} className={tab === value ? "font-bold text-[#1563ff]" : "text-neutral-400"}>
                {label}
              </button>
            ))}
          </div>
          {panel.length === 0 && <p className="text-sm text-neutral-500">Tidak ada task.</p>}
          {panel.map((t) => (
            <div key={t.id} className="flex items-start gap-3 rounded-2xl border border-neutral-100 p-4 shadow-sm">
              <button onClick={() => openForm(t)} className="min-w-0 flex-1 text-left">
                <p className={`text-sm font-bold ${t.status === "done" ? "line-through" : ""}`}>{t.title}</p>
                <p className="text-xs text-neutral-400">{t.assignee?.name ?? "Tanpa assignee"}</p>
              </button>
              <button onClick={() => setStatus(t.id, t.status === "done" ? "todo" : "done")}
                aria-label={t.status === "done" ? "Tandai belum selesai" : "Tandai selesai"}
                className={`flex h-6 w-6 items-center justify-center rounded-full border ${t.status === "done" ? "border-[#1563ff] bg-[#1563ff] text-white" : "border-neutral-300"}`}>
                {t.status === "done" && <Check size={14} />}
              </button>
            </div>
          ))}
        </aside>
      </div>
      <ChatWidget />

      {open && (
        <div className="fixed inset-0 z-10 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-5">
            <h2 className="mb-3 text-lg font-extrabold">{editing ? "Edit task" : "Tambah task"}</h2>
            {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
            <TaskForm users={users} initial={editing ?? undefined} onSubmit={save} onCancel={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}