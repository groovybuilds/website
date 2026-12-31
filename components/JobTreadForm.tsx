"use client";

import { useEffect, useRef, useState } from "react";

const remodelTypes = [
  "Full Remodel",
  "Addition",
  "Basement",
  "Bathroom",
  "Kitchen",
  "Garage",
  "Home Exterior",
  "Roof",
  "Patio",
  "Porch",
  "Deck",
  "Landscape",
  "Restoration",
];

const leadSources = [
  "Angi",
  "Facebook",
  "Google",
  "Home Advisor",
  "Instagram",
  "Insurance",
  "Internet Search",
  "Referral",
  "Trade Show",
  "Website",
];

const embedUrl = "https://app.jobtread.com/web-form.js";
type InitializeForm = (form: HTMLFormElement) => void;
type JobTreadRuntime = {
  _jt?: { require?: (name: string) => { default?: InitializeForm } };
};

let embedPromise: Promise<InitializeForm> | undefined;
const initializedForms = new WeakSet<HTMLFormElement>();

function loadJobTread(): Promise<InitializeForm> {
  if (embedPromise) return embedPromise;

  embedPromise = new Promise<InitializeForm>((resolve, reject) => {
    const script = document.createElement("script");
    let settled = false;
    const timeout = window.setTimeout(() => fail(), 12000);

    function fail() {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("The inquiry form is unavailable."));
    }

    script.async = true;
    script.src = embedUrl;
    script.onerror = fail;
    script.onload = () => {
      if (settled) return;
      try {
        // The vendor script scans once on execution, rather than watching for
        // new forms. Use its existing per-form initializer to bind each mount
        // exactly once. No marker is exposed for the automatic initial scan.
        const initialize = (window as JobTreadRuntime)._jt?.require?.(
          "src/functions/initialize-web-form.js"
        )?.default;
        if (typeof initialize !== "function") throw new Error("Missing initializer");
        settled = true;
        window.clearTimeout(timeout);
        resolve(initialize);
      } catch {
        fail();
      }
    };
    document.body.appendChild(script);
  }).catch((error) => {
    embedPromise = undefined;
    throw error;
  });

  return embedPromise;
}

export default function JobTreadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    // Existing service links may preselect only the corresponding remodel type.
    // Do not send or submit any details; the visitor has to complete the inquiry.
    const service = new URLSearchParams(window.location.search).get("service");
    const selectedType = service === "bathrooms" ? "Bathroom" : service === "kitchens" ? "Kitchen" : null;
    if (selectedType) {
      for (const input of formRef.current?.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="job.custom.22PX3XQN7XzQ"]') ?? []) {
        if (input.value === selectedType) input.checked = true;
      }
    }

    const form = formRef.current;
    let active = true;
    if (form) {
      loadJobTread()
        .then((initialize) => {
          if (!active || !form.isConnected) return;
          if (!initializedForms.has(form)) {
            initialize(form);
            initializedForms.add(form);
          }
          setStatus("ready");
        })
        .catch(() => {
          if (active) setStatus("unavailable");
        });
    }

    return () => { active = false; };
  }, []);

  return (
    <form
      ref={formRef}
      className="jtwf relative z-30 mx-auto max-w-xl space-y-5 rounded-2xl bg-white p-5 text-neutral-950 shadow-2xl sm:p-6"
      method="post"
      // Cancel the browser's native action on every submit, even when the
      // vendor binding is absent or fails. JobTread handles its own submission.
      onSubmitCapture={(event) => event.preventDefault()}
      data-key="22TPuCQjvEkf4ED4mhngeTv9rVnQTPyhcC"
      data-success-message="Thank you for reaching out to Groovy Builds. We’ve successfully received your project inquiry and appreciate you considering us for your space. A member of our team will review the details provided and follow up shortly to discuss your project, scheduling, and next steps."
      data-success-url="https://groovybuilds.com"
    >
      <div className="text-center">
        <img
          className="mx-auto max-h-24 max-w-full"
          src="https://cdn.jobtread.com/G1QAaBwHdkw8xHbou6bdef37pW1qdtwehyInjygPeaQOS1-JvLUiAlmUlRydhPI1zO3aA9KBIp7FoZAqQhYAptaOJYqF80uhjg7ZGM0Z.NxJON_UoRKIB0FW83PLMk6Rl7q_bLOCwQWuEcPw9_BM?size=1024"
          alt="Groovy Builds"
        />
      </div>

      {status !== "ready" && (
        <p role="status" className="rounded-lg bg-neutral-100 p-4 text-sm text-neutral-800">
          {status === "loading"
            ? "Loading our secure inquiry form…"
            : "Our inquiry form is temporarily unavailable. No information has been submitted."}
          {" "}If it doesn’t load, please{" "}
          <a className="font-semibold underline" href="mailto:info@groovybuilds.com">email Groovy Builds directly</a>.
        </p>
      )}

      <fieldset disabled={status !== "ready"} aria-label="Project inquiry" className="space-y-5 disabled:opacity-60">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Name *</span>
          <input
            className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-neutral-900"
            type="text"
            name="contact.name"
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Email</span>
            <input
              className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-neutral-900"
              type="email"
              name="contact.custom.22PX3XQN5fVw"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Phone</span>
            <input
              className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-neutral-900"
              type="tel"
              name="contact.custom.22PX3XQN6nCp"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Address *</span>
          <textarea
            className="min-h-24 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-neutral-900"
            name="location.address"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Lead Source</span>
          <select
            className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 outline-none transition focus:border-neutral-900"
            name="account.custom.22PX3XQN35Dj"
            defaultValue=""
          >
            <option value="" />
            {leadSources.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Remodel Type</legend>
          <div className="grid gap-2 rounded-lg border border-neutral-300 p-3 sm:grid-cols-2">
            {remodelTypes.map((type) => (
              <label key={type} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="job.custom.22PX3XQN7XzQ"
                  value={type}
                  className="size-4"
                />
                <span>{type}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Description *</span>
          <textarea
            className="min-h-28 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-neutral-900"
            name="job.description"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Files & Photos</span>
          <input
            className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-sm"
            type="file"
            name="account.files"
            multiple
          />
        </label>

        <button
          className="w-full rounded-xl bg-[#a8c6fe] px-5 py-3 text-sm font-semibold text-[#323b4c] transition hover:brightness-95 disabled:cursor-not-allowed"
          type="submit"
          data-submit-button="true"
        >
          Submit
        </button>
      </fieldset>
    </form>
  );
}
