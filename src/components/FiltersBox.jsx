export default function FiltersBox() {
  return (
    <aside className="w-[234px] border border-[var(--border-medium)] text-[var(--text-label)]">
      <div className="h-[18px] pr-[102px] bg-[var(--bg-filter-title)] text-[var(--color-accent)] text-right leading-[18px]">Filters</div>
      <label className="grid grid-cols-[50px_1fr_20px_1fr] items-center h-8 pl-[7px] border-b border-[var(--border-light)]">Price <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" placeholder="Low" /> <span>to</span> <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" placeholder="High" /></label>
      <label className="grid grid-cols-[50px_1fr_20px_1fr] items-center h-8 pl-[7px] border-b border-[var(--border-light)]">Make <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" value="All" readOnly /></label>
      <label className="grid grid-cols-[50px_1fr_20px_1fr] items-center h-8 pl-[7px] border-b border-[var(--border-light)]">Model <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" placeholder="e.g. Corvette" /></label>
      <label className="grid grid-cols-[50px_1fr_20px_1fr] items-center h-8 pl-[7px] border-b border-[var(--border-light)]">Year <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" placeholder="Low" /> <span>to</span> <input className="min-w-0 w-[72px] border-0 text-[var(--text-page-faint)] bg-transparent" placeholder="High" /></label>
      <label className="flex gap-[6px] h-[30px] pl-[7px] border-b-0"> <input className="w-4 h-4" type="checkbox" /> Private sellers only</label>
    </aside>
  );
}
