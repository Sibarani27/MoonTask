"use client";

import { useState, type FormEvent } from "react";
import { STATUS_LABEL, type Status, type TaskInput, type User } from "../lib/types";

const EMPTY: TaskInput = {
  title: "",
  description: "",
  status: "todo",
  deadline: "",
  assignee_id: null,
};

type Props = {
  users: User[];
  initial?: TaskInput;
  onSubmit: (data: TaskInput) => Promise<boolean>;
  onCancel: () => void;
};

export default function TaskForm({ users, initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<TaskInput>(initial ?? EMPTY);
  const field = "w-full rounded-xl border border-neutral-200 bg-white p-2";

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input className={field} placeholder="Judul" required maxLength={200} autoFocus
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea className={field} placeholder="Deskripsi"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-3">
        <select className={field} aria-label="Status" value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <input className={field} type="date" aria-label="Deadline" required
          value={form.deadline}
          onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        <select className={field} aria-label="Assignee" value={form.assignee_id ?? ""}
          onChange={(e) => setForm({ ...form, assignee_id: Number(e.target.value) || null })}>
          <option value="">Tanpa assignee</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-full border border-neutral-200 px-4 py-2 text-sm">
          Batal
        </button>
        <button className="rounded-full bg-[#1f1f21] px-4 py-2 text-sm font-bold text-white">
          {initial ? "Simpan" : "Tambah"}
        </button>
      </div>
    </form>
  );
}