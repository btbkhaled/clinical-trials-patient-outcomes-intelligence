import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white/45">
      <div className="flex flex-col gap-3 px-4 py-6 text-[11px] text-muted sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <span className="font-medium text-ink">Clinical Trials & Patient Outcomes Intelligence</span> · Signature Project 04
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/methods" className="link">
            Methods & limits
          </Link>
          <a
            href="https://clinicaltrials.gov/data-api/api"
            className="link"
            target="_blank"
            rel="noreferrer"
          >
            ClinicalTrials.gov API
          </a>
          <a href="https://www.equator-network.org/" className="link" target="_blank" rel="noreferrer">
            EQUATOR
          </a>
          <span className="mono text-[10px]">CC BY 4.0 · code MIT</span>
        </div>
      </div>
    </footer>
  );
}
