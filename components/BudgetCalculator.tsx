"use client";

import Link from "next/link";
import { useState } from "react";
import {
  choiceLabels, defaultSelection, estimateBudget, formatPlanningRange, inquiryHref,
  PROJECTS, PROJECT_TYPES, PRICING_MODEL, selectionSummary, type ProjectType, type Selection,
} from "@/lib/remodel-budget";

type Choice<T extends string> = { value: T; label: string; detail?: string };
type ChoiceGroupProps<T extends string> = {
  id: string;
  title: string;
  description?: string;
  value: T;
  choices: readonly Choice<T>[];
  onChange: (value: T) => void;
};

function ChoiceGroup<T extends string>({ id, title, description, value, choices, onChange }: ChoiceGroupProps<T>) {
  return (
    <fieldset aria-describedby={description ? id + "-description" : undefined} className="min-w-0">
      <legend className="text-lg font-semibold tracking-tight text-white">{title}</legend>
      {description ? <p id={id + "-description"} className="mt-1.5 text-sm leading-6 text-white/65">{description}</p> : null}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {choices.map((choice) => {
          const selected = value === choice.value;
          return (
            <label key={choice.value} className={`relative flex min-h-[64px] cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition focus-within:ring-2 focus-within:ring-white focus-within:ring-offset-2 focus-within:ring-offset-black ${selected ? "border-[#f4f0e8]/70 bg-[#f4f0e8]/10" : "border-white/15 bg-white/[0.025] hover:border-white/35 hover:bg-white/[0.06]"}`}>
              <input type="radio" name={id} value={choice.value} checked={selected} onChange={() => onChange(choice.value)}
                className="mt-[3px] size-4 shrink-0 cursor-pointer accent-[#f4f0e8] focus-visible:outline-none" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-5 text-white">{choice.label}</span>
                {choice.detail ? <span className="mt-1 block text-xs leading-[1.45] text-white/65">{choice.detail}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function BudgetCalculator({ initialProject }: { initialProject: ProjectType }) {
  const [selection, setSelection] = useState<Selection>(() => defaultSelection(initialProject));
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const result = estimateBudget(selection);
  const project = PROJECTS[selection.project];
  const rates = PRICING_MODEL[selection.project];
  const addOn = (range: {low:number;high:number}) => `+${formatPlanningRange(range)}`;
  const summary = selectionSummary(selection) + (result.estimate ? `\nPlanning range: ${formatPlanningRange(result.estimate)} (not a quote)` : "\nSite-specific estimate required.");
  const select = <K extends keyof Selection>(key: K, value: Selection[K]) => {
    setCopyStatus("idle");
    setSelection((current) => key === "project"
      ? { ...current, project: value as ProjectType, size: "typical" }
      : { ...current, [key]: value });
  };

  async function copyNotes() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  }

  const sizes = (["compact", "typical", "large"] as const).map((value, index) => ({
    value, label: choiceLabels.size[value], detail: `${project.sizes[index]} · ${formatPlanningRange(rates.sizes[value])}`,
  }));
  const primaryLabel = result.kind === "range" ? "Estimated investment" : "A closer look is needed";
  const hero = selection.project === "kitchen" ? "cabinetry, surfaces and appliances" : "tile, fixtures and vanities";

  return (
    <section aria-label="Remodel budget planning tool" className="grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.8fr)] lg:gap-10 sm:py-14">
      <div className="min-w-0">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs uppercase tracking-[0.2em] text-white/55">Your project</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Build your remodel budget.</h2></div>
          <button type="button" onClick={() => { setSelection(defaultSelection(initialProject)); setCopyStatus("idle"); }} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Reset choices</button>
        </div>
        <a href="#budget-result" className="sticky top-0 z-20 mb-5 flex items-center justify-between gap-4 rounded-2xl border border-white/25 bg-[#202020] px-4 py-3 text-sm text-white/90 shadow-xl lg:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <span><span className="block text-[10px] uppercase tracking-[0.15em] text-white/60">Live budget</span><strong className="mt-1 block" aria-live="polite">{result.estimate ? formatPlanningRange(result.estimate) : "Needs a tailored estimate"}</strong></span>
          <span className="shrink-0 text-xs font-semibold" aria-hidden="true">View ↓</span>
        </a>
        <div className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
          <ChoiceGroup id="budget-project" title="01. Project type" value={selection.project}
            choices={PROJECT_TYPES.map((value) => ({ value, label: PROJECTS[value].label, detail: PROJECTS[value].detail }))}
            onChange={(value) => select("project", value)} />
          <div className="border-t border-white/10" />
          <ChoiceGroup id="budget-size" title="02. Room size" description="Approximate finished floor area, not the total house. Fixed trade and setup costs mean smaller rooms do not automatically cost proportionally less." value={selection.size}
            choices={[...sizes, { value: "unsure" as const, label: "Not sure", detail: "We can confirm dimensions together" }]}
            onChange={(value) => select("size", value)} />
          <div className="border-t border-white/10" />
          <p className="text-sm leading-6 text-white/70">This calculator covers a complete renovation with {hero}. For a selective update or repair, <Link href={inquiryHref(selection.project)} className="font-semibold text-white underline underline-offset-4">let’s discuss your scope</Link>.</p>
          <div className="border-t border-white/10" />
          <ChoiceGroup id="budget-layout" title="03. Layout" value={selection.layout}
            choices={[
              { value: "same", label: "Keep the current layout", detail: "Fixtures and major locations stay substantially the same · Included" },
              { value: "moderate", label: "Reconfigure some elements", detail: `${selection.project === "kitchen" ? "Cabinet and appliance relocation, without major structural work" : "A different fixture arrangement or shower layout"} · ${addOn(rates.layout)}` },
              { value: "major", label: "Major changes or not sure", detail: "Wall removal, expanded footprint, structural work or major service changes" },
            ]} onChange={(value) => select("layout", value)} />
          <div className="border-t border-white/10" />
          <ChoiceGroup id="budget-finish" title="04. Finish direction" value={selection.finish}
            choices={[
              { value: "quality", label: "High-quality finishes", detail: "Thoughtfully selected, durable materials and fixtures · Included" },
              { value: "premium", label: "Premium finishes", detail: `Higher-end material and fixture selections · ${addOn(rates.premium)}` },
              { value: "custom", label: "Highly custom", detail: `Allowance for custom millwork or statement material selections; exact fabrication needs review · ${addOn(rates.custom)}` },
            ]} onChange={(value) => select("finish", value)} />
          <div className="border-t border-white/10" />
          <ChoiceGroup id="budget-complexity" title="05. Other considerations" value={selection.complexity}
            choices={[
              { value: "none", label: "None identified", detail: "A straightforward renovation as far as I know" },
              { value: "features", label: "Additional specialty features", detail: `${selection.project === "kitchen" ? "An additional feature beyond finish selections, e.g. a beverage station or integrated lighting" : "An additional system beyond finish selections, such as heated floors or steam"} · ${addOn(rates.specialty)}` },
              { value: "conditions", label: "Unknown existing conditions", detail: "Possible water damage, structural issues, older systems or other concerns" },
            ]} onChange={(value) => select("complexity", value)} />
        </div>
        <p className="mt-5 text-xs leading-6 text-white/55">No name, address or contact information is required to use the calculator. Your choices are not submitted by this tool.</p>
      </div>

      <aside id="budget-result" className="min-w-0 scroll-mt-6 lg:sticky lg:top-6">
        <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#141414] shadow-[0_22px_70px_rgba(0,0,0,0.45)]">
          <div className="border-b border-black/10 bg-[#f4f0e8] px-6 py-7 text-neutral-950 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/55">{project.label}</p>
            <p className="mt-3 text-sm font-medium text-neutral-700">{primaryLabel}</p>
            <div role="status" aria-live="polite" aria-atomic="true">
              {result.estimate ? <p className="mt-3 break-words text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">{formatPlanningRange(result.estimate)}</p>
                : <>
                  <p className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Let&apos;s tailor it.</p>
                  <p className="mt-4 text-sm leading-6 text-neutral-700">Typical reference for a straightforward full remodel: <strong className="text-neutral-950">{formatPlanningRange(result.reference)}</strong>. This is <strong>not</strong> an estimate for your selected scope.</p>
                </>}
              {result.kind === "range" ? <p className="mt-4 text-sm leading-6 text-neutral-700">A broad planning range for the selected features, not a fixed quote or a guaranteed maximum.</p> : null}
              {result.reasons.length ? <div className="mt-5 border-t border-black/15 pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-700">What we need to review</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-neutral-800">{result.reasons.map((reason) => <li key={reason} className="flex gap-2"><span aria-hidden="true">•</span><span>{reason}</span></li>)}</ul>
              </div> : null}
            </div>
            {result.estimate && <div className="mt-6 border-t border-black/15 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-700">Budget breakdown</h3>
              <dl className="mt-3 space-y-3 text-sm">
                {result.breakdown.map((item, i) => <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-1 sm:gap-2"><dt className="text-neutral-700">{item.label}</dt><dd className="font-semibold tabular-nums">{i ? "+" : ""}{formatPlanningRange(item.amount)}</dd></div>)}
              </dl>
            </div>}
          </div>
          <div className="p-6 sm:p-8">
            <h3 className="text-xl font-semibold tracking-tight">Ready to discuss your project?</h3>
            <p className="mt-3 text-sm leading-6 text-white/70">Tell us about your space and priorities. A site-specific scope, selections and existing conditions are needed before any construction price can be confirmed.</p>
            <Link href={inquiryHref(selection.project)} className="mt-6 flex min-h-[48px] items-center justify-center rounded-full bg-[#f4f0e8] px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Start a project inquiry →</Link>
            <button type="button" onClick={copyNotes} className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/85 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Copy my project notes</button>
            <p className="mt-2 text-xs leading-5 text-white/60" role="status" aria-live="polite">{copyStatus === "copied" ? "Copied. Paste your notes into the inquiry if you’d like." : copyStatus === "manual" ? "Clipboard unavailable; open the notes below to copy them manually." : "Copying does not submit anything."}</p>
            <details open={copyStatus === "manual" ? true : undefined} className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <summary className="cursor-pointer text-sm font-semibold text-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Review project notes</summary>
              <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-xs leading-6 text-white/70">{summary}</pre>
            </details>
            <Link href={project.path} className="mt-6 inline-block text-sm font-semibold text-white/75 underline-offset-4 hover:text-white hover:underline">Explore completed work →</Link>
          </div>
        </div>
        <p className="mt-5 text-xs leading-6 text-white/60">This tool is for early budgeting only. It is not a proposal or offer to perform work. Exact labor, materials, allowances, design and permit costs are determined after reviewing your project.</p>
      </aside>
    </section>
  );
}
