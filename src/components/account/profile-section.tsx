"use client";

import * as React from "react";
import Link from "next/link";
import { KeyRound, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  BD_PHONE_REGEX,
  type CustomerProfileDto,
  type NotificationPrefsDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

const USUAL_SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export function ProfileSection({ profile }: { profile: CustomerProfileDto }) {
  const { setUser, logout } = useAuth();

  const [name, setName] = React.useState(profile.name);
  const [phone, setPhone] = React.useState(profile.phone || "");
  const [preferredSize, setPreferredSize] = React.useState<string | null>(
    profile.preferredSize,
  );
  const [prefs, setPrefs] = React.useState<NotificationPrefsDto>(
    profile.notificationPrefs ?? {
      orderEmail: true,
      promoEmail: false,
      smsUpdates: true,
    },
  );
  const [saving, setSaving] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    const cleanPhone = phone.trim() ? phone.replace(/[^\d+]/g, "") : null;
    if (cleanPhone && !BD_PHONE_REGEX.test(cleanPhone)) {
      toast.error("Enter a valid Bangladesh mobile number (e.g. 01712345678).");
      return;
    }

    setSaving(true);
    try {
      const updated = await shopProxyFetch<CustomerProfileDto>(
        "/account/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            phone: cleanPhone,
            preferredSize,
            notificationPrefs: prefs,
          }),
        },
      );
      setUser(updated);
      toast.success("Profile updated.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError ? err.message : "Could not update profile.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="border border-border bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <h2 className="text-base font-black uppercase tracking-tight">
            Profile &amp; Preferences
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success">
            <ShieldCheck className="size-4" strokeWidth={2} />
            Email Verified
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pf-name">Full Name</Label>
            <Input
              id="pf-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="pf-email">Email</Label>
            <Input
              id="pf-email"
              type="email"
              value={profile.email}
              readOnly
              className="mt-1.5 bg-background text-muted-foreground"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="pf-phone">Mobile Number (for delivery)</Label>
          <Input
            id="pf-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="mt-1.5 max-w-sm"
          />
        </div>

        {/* My Size */}
        <div className="border-t border-border pt-4">
          <Label>My Usual Size</Label>
          <p className="mt-1 text-xs text-muted-foreground">
            Pre-selected on product pages when in stock.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {USUAL_SIZES.map((sz) => {
              const active = preferredSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPreferredSize(active ? null : sz)}
                  className={cn(
                    "min-h-11 min-w-12 border px-3 text-xs font-bold uppercase transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white hover:bg-muted",
                  )}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="border-t border-border pt-4 space-y-3">
          <Label>Notification Preferences</Label>

          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 border border-border px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold uppercase">Order Emails</p>
              <p className="text-[11px] text-muted-foreground">
                Order confirmation and shipping updates
              </p>
            </div>
            <Checkbox
              checked={prefs.orderEmail}
              onCheckedChange={(checked) =>
                setPrefs((p) => ({ ...p, orderEmail: Boolean(checked) }))
              }
            />
          </label>

          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 border border-border px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold uppercase">Order SMS Updates</p>
              <p className="text-[11px] text-muted-foreground">
                Confirmed, shipped, and delivery notices
              </p>
            </div>
            <Checkbox
              checked={prefs.smsUpdates}
              onCheckedChange={(checked) =>
                setPrefs((p) => ({ ...p, smsUpdates: Boolean(checked) }))
              }
            />
          </label>

          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 border border-border px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold uppercase">New Drops &amp; Offers</p>
              <p className="text-[11px] text-muted-foreground">
                Occasional restocks and seasonal drops
              </p>
            </div>
            <Checkbox
              checked={prefs.promoEmail}
              onCheckedChange={(checked) =>
                setPrefs((p) => ({ ...p, promoEmail: Boolean(checked) }))
              }
            />
          </label>
        </div>

        <Button type="submit" disabled={saving} size="lg">
          {saving && (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          )}
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </Button>
      </form>

      {/* Password & Sign out */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-white p-5">
        <Link
          href="/account/forgot-password"
          className="inline-flex min-h-11 items-center gap-2 border border-border bg-white px-4 text-xs font-bold uppercase tracking-wider hover:bg-muted"
        >
          <KeyRound className="size-4" strokeWidth={1.9} />
          <span>Reset Password</span>
        </Link>

        <Button
          type="button"
          variant="destructive"
          disabled={loggingOut}
          onClick={handleLogout}
        >
          {loggingOut ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          ) : (
            <LogOut className="size-4" strokeWidth={1.9} />
          )}
          <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
        </Button>
      </div>
    </div>
  );
}
