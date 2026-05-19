"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, Mic2, Smile } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { FormRow, inputClassName, textareaClassName } from "@/components/FormRow";
import { FeedbackAlert } from "@/components/FeedbackAlert";
import { COST_FIELDS, formatCurrency, totalCost } from "@/lib/concert-metrics";
import type { CostKey } from "@/lib/concert-metrics";

const emptyCosts = (): Record<CostKey, string> =>
  Object.fromEntries(COST_FIELDS.map(({ key }) => [key, "0"])) as Record<
    CostKey,
    string
  >;

export function AddConcertForm() {
  const router = useRouter();
  const formTopRef = useRef<HTMLDivElement>(null);
  const [concertName, setConcertName] = useState("");
  const [artist, setArtist] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [concertDate, setConcertDate] = useState("");
  const [distance, setDistance] = useState("");
  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState("");
  const [costs, setCosts] = useState(emptyCosts);
  const [funRating, setFunRating] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedCosts = useMemo(() => {
    const out = {} as Record<CostKey, number>;
    for (const { key } of COST_FIELDS) {
      out[key] = parseFloat(costs[key]) || 0;
    }
    return out;
  }, [costs]);

  const liveTotal = useMemo(() => totalCost(parsedCosts), [parsedCosts]);

  function resetForm() {
    setConcertName("");
    setArtist("");
    setVenue("");
    setCity("");
    setState("");
    setConcertDate("");
    setDistance("");
    setHours("");
    setNotes("");
    setCosts(emptyCosts());
    setFunRating(7);
  }

  function updateCost(key: CostKey, value: string) {
    setCosts((prev) => ({ ...prev, [key]: value }));
  }

  function scrollToTop() {
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const hoursNum = parseFloat(hours);
    if (!hoursNum || hoursNum <= 0) {
      setError(
        "Please enter how many hours you were at the event (must be greater than 0)."
      );
      scrollToTop();
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setError("You need to be logged in to save a concert.");
      scrollToTop();
      return;
    }

    const { error: insertError } = await supabase.from("concerts").insert({
      user_id: user.id,
      concert_name: concertName.trim(),
      artist: artist.trim(),
      venue: venue.trim(),
      city: city.trim(),
      state: state.trim(),
      concert_date: concertDate,
      distance_from_home: parseFloat(distance) || 0,
      hours_at_event: hoursNum,
      fun_rating: funRating,
      notes: notes.trim() || null,
      ...parsedCosts,
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      scrollToTop();
      return;
    }

    toast.success("Concert saved!", {
      description: "Check My Concerts or your Dashboard for updates.",
    });
    resetForm();
    router.refresh();
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <section ref={formTopRef} className="scroll-mt-24">
        {error && (
          <FeedbackAlert
            variant="error"
            message={error}
            onDismiss={() => setError(null)}
          />
        )}
      </section>

      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body space-y-3">
          <header className="flex items-center gap-2">
            <Mic2 className="text-primary size-5" aria-hidden />
            <section>
              <h2 className="card-title text-lg">Concert details</h2>
              <p className="text-sm opacity-60">Tell us about the show you went to.</p>
            </section>
          </header>

          <FormRow label="Concert name" htmlFor="concert_name" required>
            <input
              id="concert_name"
              className={inputClassName}
              value={concertName}
              onChange={(e) => setConcertName(e.target.value)}
              required
              placeholder="e.g. Summer Tour Night 1"
            />
          </FormRow>
          <FormRow label="Artist or band" htmlFor="artist" required>
            <input
              id="artist"
              className={inputClassName}
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              required
            />
          </FormRow>
          <FormRow label="Venue" htmlFor="venue" required>
            <input
              id="venue"
              className={inputClassName}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
            />
          </FormRow>
          <FormRow label="City" htmlFor="city" required>
            <input
              id="city"
              className={inputClassName}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </FormRow>
          <FormRow label="State" htmlFor="state" required helper="e.g. CA or California">
            <input
              id="state"
              className={inputClassName}
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            />
          </FormRow>
          <FormRow label="Concert date" htmlFor="concert_date" required>
            <input
              id="concert_date"
              type="date"
              className={inputClassName}
              value={concertDate}
              onChange={(e) => setConcertDate(e.target.value)}
              required
            />
          </FormRow>
          <FormRow
            label="Distance from home"
            htmlFor="distance"
            helper="Miles you traveled (one way or round trip — stay consistent)"
          >
            <input
              id="distance"
              type="number"
              min="0"
              step="0.1"
              className={inputClassName}
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
            />
          </FormRow>
          <FormRow
            label="Hours at event"
            htmlFor="hours"
            required
            helper="Approximate time at the venue"
          >
            <input
              id="hours"
              type="number"
              min="0.25"
              step="0.25"
              className={inputClassName}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              required
            />
          </FormRow>
          <FormRow label="Notes" htmlFor="notes" helper="Optional memories or details">
            <textarea
              id="notes"
              className={textareaClassName}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opening act, seat location, weather…"
            />
          </FormRow>
        </section>
      </section>

      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body space-y-3">
          <header className="flex items-center gap-2">
            <DollarSign className="text-primary size-5" aria-hidden />
            <section>
              <h2 className="card-title text-lg">Costs</h2>
              <p className="text-sm opacity-60">
                Enter amounts in dollars. Leave blank or 0 if it does not apply.
              </p>
            </section>
          </header>

          <section className="grid gap-3 sm:grid-cols-2">
            {COST_FIELDS.map(({ key, label }) => (
              <FormRow key={key} label={label} htmlFor={key}>
                <input
                  id={key}
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClassName}
                  value={costs[key]}
                  onChange={(e) => updateCost(key, e.target.value)}
                />
              </FormRow>
            ))}
          </section>

          <section className="bg-primary/10 rounded-box flex items-center justify-between px-4 py-3 transition-all duration-300">
            <span className="font-semibold">Total concert cost</span>
            <span className="text-primary text-xl font-bold tabular-nums">
              {formatCurrency(liveTotal)}
            </span>
          </section>
        </section>
      </section>

      <section className="card bg-base-100 border-base-300 border shadow-sm">
        <section className="card-body space-y-4">
          <header className="flex items-center gap-2">
            <Smile className="text-primary size-5" aria-hidden />
            <section>
              <h2 className="card-title text-lg">Personal rating</h2>
              <p className="text-sm opacity-60">
                How was the show for you? 1 = Terrible, 10 = Best ever
              </p>
            </section>
          </header>
          <section className="flex items-center justify-between text-xs font-medium">
            <span>Terrible Time (1)</span>
            <span className="badge badge-primary badge-lg">{funRating}</span>
            <span>Best Time Ever (10)</span>
          </section>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={funRating}
            onChange={(e) => setFunRating(Number(e.target.value))}
            className="range range-primary"
          />
        </section>
      </section>

      <button
        type="submit"
        className={`btn btn-primary btn-lg w-full ${loading ? "loading" : ""}`}
        disabled={loading}
      >
        {loading ? "Saving…" : "Save concert"}
      </button>
    </form>
  );
}
