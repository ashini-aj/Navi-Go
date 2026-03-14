"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Key, Loader2, Mail, Phone, Save, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, loading: authLoading, refetch } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName ?? "");
      // Fetch full profile to get phone
      fetch(`/api/users/${user.userId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.data?.phone) setPhone(data.data.phone);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const body: Record<string, string> = { displayName, phone };
      if (currentPassword && newPassword) {
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }
      const res = await fetch(`/api/users/${user?.userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save profile.");
      } else {
        setSuccess("Profile updated successfully.");
        setCurrentPassword("");
        setNewPassword("");
        await refetch();
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/20">
            <User className="h-7 w-7 text-yellow-300" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">My Account</h1>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
          {error && <p className="rounded-xl bg-red-500/20 px-4 py-2 text-sm text-red-200">{error}</p>}
          {success && <p className="rounded-xl bg-green-500/20 px-4 py-2 text-sm text-green-200">{success}</p>}

          <h2 className="text-sm font-medium uppercase tracking-wider text-slate-400">Profile Info</h2>

          <label className="flex flex-col gap-2 text-sm">
            Display name
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/80 px-3">
              <User className="h-4 w-4 text-yellow-300" />
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="flex-1 bg-transparent py-3 outline-none"
                placeholder="Your name"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Email address
            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/40 px-3 opacity-60">
              <Mail className="h-4 w-4 text-yellow-300" />
              <input value={user?.email ?? ""} disabled className="flex-1 bg-transparent py-3 outline-none cursor-not-allowed" />
            </div>
            <p className="text-xs text-slate-500">Email cannot be changed.</p>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Phone number
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/80 px-3">
              <Phone className="h-4 w-4 text-yellow-300" />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 bg-transparent py-3 outline-none"
                placeholder="0771234567"
              />
            </div>
          </label>

          <hr className="border-white/10" />
          <h2 className="text-sm font-medium uppercase tracking-wider text-slate-400">Change Password</h2>
          <p className="text-xs text-slate-500">Leave blank if you do not want to change your password.</p>

          <label className="flex flex-col gap-2 text-sm">
            Current password
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/80 px-3">
              <Key className="h-4 w-4 text-yellow-300" />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="flex-1 bg-transparent py-3 outline-none"
                placeholder="••••••••"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            New password
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/80 px-3">
              <Key className="h-4 w-4 text-yellow-300" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                className="flex-1 bg-transparent py-3 outline-none"
                placeholder="At least 6 characters"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-yellow-400 py-3 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes
          </button>
        </form>
      </div>
    </div>
  );
}
