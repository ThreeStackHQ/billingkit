"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Meter {
  id: string;
  name: string;
  eventName: string;
  aggregation: string;
  unitLabel: string;
  billingPeriod: string;
  createdAt: string;
}

interface MeterForm {
  name: string;
  eventName: string;
  aggregation: string;
  unitLabel: string;
  billingPeriod: string;
}

const defaultForm: MeterForm = {
  name: "",
  eventName: "",
  aggregation: "count",
  unitLabel: "events",
  billingPeriod: "month",
};

export function MetersContent() {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<MeterForm>(defaultForm);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/meters");
      if (res.ok) {
        const data = (await res.json()) as Meter[];
        setMeters(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async () => {
    if (!form.name || !form.eventName) {
      toast.error("Name and event name are required");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/meters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Meter created");
      setOpen(false);
      setForm(defaultForm);
      void load();
    } catch {
      toast.error("Failed to create meter");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/meters/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      toast.success("Meter deleted");
      void load();
    } catch {
      toast.error("Failed to delete meter");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>All Meters</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Create Meter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Meter</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="meter-name">Name</Label>
                <Input
                  id="meter-name"
                  placeholder="API Calls"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event-name">Event Name</Label>
                <Input
                  id="event-name"
                  placeholder="api.call"
                  value={form.eventName}
                  onChange={(e) =>
                    setForm({ ...form, eventName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Aggregation</Label>
                <Select
                  value={form.aggregation}
                  onValueChange={(v) => setForm({ ...form, aggregation: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sum">Sum</SelectItem>
                    <SelectItem value="count">Count</SelectItem>
                    <SelectItem value="max">Max</SelectItem>
                    <SelectItem value="last">Last</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit-label">Unit Label</Label>
                <Input
                  id="unit-label"
                  placeholder="events"
                  value={form.unitLabel}
                  onChange={(e) =>
                    setForm({ ...form, unitLabel: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Billing Period</Label>
                <Select
                  value={form.billingPeriod}
                  onValueChange={(v) =>
                    setForm({ ...form, billingPeriod: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Monthly</SelectItem>
                    <SelectItem value="day">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button onClick={() => void handleCreate()} disabled={creating}>
                {creating ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-slate-500 text-sm py-8 text-center">Loading...</p>
        ) : meters.length === 0 ? (
          <p className="text-slate-500 text-sm py-8 text-center">
            No meters yet. Create one above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Name
                  </th>
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Event
                  </th>
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Aggregation
                  </th>
                  <th className="text-left py-3 px-2 text-slate-400 font-medium">
                    Created
                  </th>
                  <th className="text-right py-3 px-2 text-slate-400 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {meters.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-2 text-white font-medium">
                      {m.name}
                    </td>
                    <td className="py-3 px-2 text-slate-400 font-mono text-xs">
                      {m.eventName}
                    </td>
                    <td className="py-3 px-2">
                      <Badge variant="secondary">{m.aggregation}</Badge>
                    </td>
                    <td className="py-3 px-2 text-slate-400 text-xs">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-2 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label="Edit meter"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-red-400 hover:text-red-300"
                        onClick={() => void handleDelete(m.id)}
                        aria-label="Delete meter"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
