"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Manrope } from "next/font/google";
import { Eye, EyeOff } from "lucide-react";
import { api } from "../../lib/api";

const font = Manrope({ subsets: ["latin"] });

// Kubus kaca sederhana dari CSS, pengganti gambar 3D
const BLOCKS = [
  "bg-white/80", "bg-[#bcd9f5]", "bg-[#7fb2e8]/80",
  "bg-[#4a8fd6]/70", "bg-white/60", "bg-[#e4effb]",
  "bg-[#bcd9f5]/70", "bg-white/90", "bg-[#4a8fd6]/90",
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const field = "w-full border-b border-neutral-200 py-3 text-sm outline-none focus:border-[#4a8fd6]";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      localStorage.setItem("token", data.access_token);
      router.push("/");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <main className={`${font.className} flex min-h-screen items-center justify-center bg-[#e4effb] p-5 text-neutral-900 [color-scheme:light]`}>
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-[#4a8fd6] shadow-2xl md:grid-cols-[2fr_3fr]">
        <section className="hidden flex-col justify-between p-8 text-white md:flex">
          <div>
            <p className="text-2xl font-extrabold">MoonTask</p>
            <p className="mt-4 text-lg">Atur tugas tim, pantau deadline, dan selesaikan bersama.</p>
          </div>
          <div aria-hidden className="mx-auto my-12 grid rotate-12 grid-cols-3 gap-1">
            {BLOCKS.map((color, i) => (
              <div key={i} className={`h-14 w-14 rounded-lg shadow-lg ${color}`} />
            ))}
          </div>
        </section>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white p-8 md:rounded-l-[2.5rem] md:p-14">
          <h1 className="text-2xl font-extrabold">Masuk ke akunmu</h1>
          <input className={field} placeholder="Username" aria-label="Username" autoComplete="username"
            value={username} onChange={(e) => setUsername(e.target.value)} required />
          <div className="relative">
            <input className={`${field} pr-10`} type={show ? "text" : "password"} placeholder="Password"
              aria-label="Password" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShow(!show)}
              aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute right-1 top-3 text-[#4a8fd6]">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button disabled={loading}
            className="w-full rounded-xl bg-[#4a8fd6] p-3 text-sm font-bold text-white hover:bg-[#3b7cc0] disabled:opacity-60">
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </main>
  );
}