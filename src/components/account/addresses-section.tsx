"use client";

import * as React from "react";
import { Check, Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  BD_PHONE_REGEX,
  type CustomerAddressDto,
  type DeliveryZone,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

interface AddressFormState {
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  area: string;
  district: string;
  zone: DeliveryZone;
  isDefault: boolean;
}

const EMPTY_FORM: AddressFormState = {
  label: "Home",
  recipientName: "",
  phone: "",
  addressLine: "",
  area: "",
  district: "Dhaka",
  zone: "inside_dhaka",
  isDefault: false,
};

export function AddressesSection({
  addresses,
  defaultName,
  defaultPhone,
  onAddressesChange,
}: {
  addresses: CustomerAddressDto[];
  defaultName: string;
  defaultPhone: string;
  onAddressesChange: (next: CustomerAddressDto[]) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | "new" | null>(null);
  const [form, setForm] = React.useState<AddressFormState>(EMPTY_FORM);
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const startNew = () => {
    setForm({
      ...EMPTY_FORM,
      recipientName: defaultName,
      phone: defaultPhone,
      isDefault: addresses.length === 0,
    });
    setEditingId("new");
  };

  const startEdit = (addr: CustomerAddressDto) => {
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      area: addr.area,
      district: addr.district,
      zone: addr.zone,
      isDefault: addr.isDefault,
    });
    setEditingId(addr.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = form.phone.replace(/[^\d+]/g, "");
    if (!BD_PHONE_REGEX.test(cleanPhone)) {
      toast.error("Enter a valid Bangladesh mobile number (e.g. 01712345678).");
      return;
    }

    setSaving(true);
    try {
      if (editingId === "new") {
        await shopProxyFetch<CustomerAddressDto>("/account/addresses", {
          method: "POST",
          body: JSON.stringify({ ...form, phone: cleanPhone }),
        });
        toast.success("Address saved.");
      } else if (editingId) {
        await shopProxyFetch<CustomerAddressDto>(
          `/account/addresses/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify({ ...form, phone: cleanPhone }),
          },
        );
        toast.success("Address updated.");
      }
      const updated = await shopProxyFetch<CustomerAddressDto[]>(
        "/account/addresses",
      );
      onAddressesChange(updated);
      setEditingId(null);
    } catch (err) {
      const msg =
        err instanceof ShopApiError ? err.message : "Could not save address.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setBusyId(id);
    try {
      await shopProxyFetch(`/account/addresses/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isDefault: true }),
      });
      const updated = await shopProxyFetch<CustomerAddressDto[]>(
        "/account/addresses",
      );
      onAddressesChange(updated);
      toast.success("Default address updated.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not set default address.";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await shopProxyFetch(`/account/addresses/${id}`, {
        method: "DELETE",
      });
      const updated = await shopProxyFetch<CustomerAddressDto[]>(
        "/account/addresses",
      );
      onAddressesChange(updated);
      toast.success("Address deleted.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError ? err.message : "Could not delete address.";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-base font-black uppercase tracking-tight">
          Saved Addresses ({addresses.length})
        </h2>
        {editingId === null && (
          <Button type="button" size="sm" onClick={startNew}>
            <Plus className="size-4" strokeWidth={1.9} />
            <span>Add Address</span>
          </Button>
        )}
      </div>

      {editingId !== null && (
        <form
          onSubmit={handleSave}
          className="border border-border bg-white p-5 space-y-4"
        >
          <h3 className="text-xs font-extrabold uppercase tracking-wider">
            {editingId === "new" ? "New Address" : "Edit Address"}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ad-label">Label</Label>
              <Input
                id="ad-label"
                required
                value={form.label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, label: e.target.value }))
                }
                placeholder="Home, Office..."
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="ad-name">Recipient Name</Label>
              <Input
                id="ad-name"
                required
                value={form.recipientName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, recipientName: e.target.value }))
                }
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ad-phone">Mobile Number</Label>
              <Input
                id="ad-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                placeholder="01XXXXXXXXX"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="ad-district">District</Label>
              <Input
                id="ad-district"
                required
                value={form.district}
                onChange={(e) =>
                  setForm((f) => ({ ...f, district: e.target.value }))
                }
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ad-area">Area / Thana</Label>
              <Input
                id="ad-area"
                required
                value={form.area}
                onChange={(e) =>
                  setForm((f) => ({ ...f, area: e.target.value }))
                }
                placeholder="e.g. Dhanmondi"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="ad-line">Address Line</Label>
              <Input
                id="ad-line"
                required
                value={form.addressLine}
                onChange={(e) =>
                  setForm((f) => ({ ...f, addressLine: e.target.value }))
                }
                placeholder="House, Road, Block"
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label>Delivery Zone</Label>
            <RadioGroup
              value={form.zone}
              onValueChange={(val) =>
                setForm((f) => ({
                  ...f,
                  zone:
                    val === "outside_dhaka" ? "outside_dhaka" : "inside_dhaka",
                }))
              }
              className="mt-2 grid grid-cols-2 gap-2"
            >
              <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-border px-3 text-xs font-bold uppercase">
                <RadioGroupItem value="inside_dhaka" />
                <span>Inside Dhaka</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-border px-3 text-xs font-bold uppercase">
                <RadioGroupItem value="outside_dhaka" />
                <span>Outside Dhaka</span>
              </label>
            </RadioGroup>
          </div>

          <label className="flex min-h-10 cursor-pointer items-center gap-3 text-xs font-semibold">
            <Checkbox
              checked={form.isDefault}
              onCheckedChange={(checked) =>
                setForm((f) => ({ ...f, isDefault: Boolean(checked) }))
              }
            />
            <span>Set as default checkout address</span>
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving && (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              )}
              <span>{saving ? "Saving..." : "Save Address"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingId(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="border border-border bg-white p-6 text-center text-sm text-muted-foreground">
          No saved address yet. Add one so checkout prefills automatically.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {addresses.map((addr) => {
            const busy = busyId === addr.id;
            return (
              <div
                key={addr.id}
                className={cn(
                  "flex flex-col justify-between border bg-white p-4 space-y-3",
                  addr.isDefault ? "border-primary" : "border-border",
                )}
              >
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-extrabold uppercase text-xs">
                      <MapPin className="size-3.5" strokeWidth={1.9} />
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-semibold">
                    {addr.recipientName} · {addr.phone}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {addr.addressLine}, {addr.area}, {addr.district}
                  </p>
                  <p className="text-[11px] font-bold uppercase text-muted-foreground">
                    {addr.zone === "inside_dhaka"
                      ? "Inside Dhaka"
                      : "Outside Dhaka"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                  {!addr.isDefault && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={busy}
                      onClick={() => handleSetDefault(addr.id)}
                    >
                      {busy ? (
                        <Loader2
                          className="size-3 animate-spin"
                          strokeWidth={2}
                        />
                      ) : (
                        <Check className="size-3" strokeWidth={2} />
                      )}
                      <span>Set Default</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={busy}
                    onClick={() => startEdit(addr)}
                  >
                    <Pencil className="size-3" strokeWidth={1.9} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={busy}
                    onClick={() => handleDelete(addr.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3" strokeWidth={1.9} />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
