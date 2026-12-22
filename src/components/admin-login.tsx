"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Flower2, LockKeyhole } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Sign in failed.");
      router.push("/admin/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return <main className="admin-login-page">
    <Link href="/" className="login-back"><ArrowLeft size={16} /> Back to the flower shop</Link>
    <div className="login-card">
      <div className="login-flower"><Flower2 size={30} strokeWidth={1.4} /></div>
      <span className="eyebrow">A PRIVATE LITTLE CORNER</span>
      <h1>Welcome back,<br /><em>flower person.</em></h1>
      <p>Sign in to your studio to tend to the details.</p>
      <form onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <span className="form-error" role="alert">{error}</span>}
        <button className="button button-dark" disabled={busy}>{busy ? "Opening the studio..." : <><LockKeyhole size={16} /> Sign in securely</>}</button>
      </form>
      <span className="login-footnote">Only studio administrators may enter.</span>
    </div>
    <span className="login-side-note">PETAL & BLOOM · THE FLOWER STUDIO</span>
  </main>;
}
