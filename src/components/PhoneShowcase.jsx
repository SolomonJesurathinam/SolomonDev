import { Link } from 'react-router-dom';

function DeviceFrame({ src, alt, label, icon, to, className = '' }) {
  return (
    <Link
      to={to}
      className={`group block overflow-hidden rounded-[28px] border-[6px] border-zinc-800 bg-zinc-950 shadow-2xl transition-all duration-300 ${className}`}
      aria-label={`View ${label}`}
    >
      {/* Subtle Android status camera punch-hole */}
      <div className="pointer-events-none absolute top-2 left-1/2 z-20 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-zinc-950 ring-1 ring-zinc-700/80" />
      <img
        src={src}
        alt={alt}
        width="460"
        height="1011"
        loading="eager"
        className="block h-full w-full object-cover object-top"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-zinc-950/95 via-zinc-950/75 to-transparent px-3 pt-6 pb-2.5">
        {icon && (
          <img
            src={icon}
            alt=""
            width="22"
            height="22"
            className="h-5 w-5 rounded-md object-cover shadow-xs"
          />
        )}
        <span className="truncate font-mono text-[11px] font-medium text-white">
          {label}
        </span>
      </div>
    </Link>
  );
}

export default function PhoneShowcase() {
  return (
    <div className="group/stage relative flex h-[390px] w-full items-center justify-center overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 px-4 py-6 shadow-2xl sm:h-[470px] lg:h-[500px]">
      {/* Subtle obsidian stage ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <div className="absolute -top-24 -right-12 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />
      </div>

      {/* Symmetrical Fanned Real Android Phones */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {/* Left fanned phone: EMI Buddy */}
        <DeviceFrame
          to="/apps/emi-buddy"
          src="/images/apps/screens/emi-raw.webp"
          icon="/images/apps/icons/emi-buddy.webp"
          label="EMI Buddy"
          alt="EMI Buddy Android app dashboard displaying monthly EMI commitments and peer debt ledger"
          className="absolute top-1/2 left-1/2 z-10 h-[280px] w-[132px] -translate-x-[128%] -translate-y-[47%] -rotate-12 opacity-95 hover:z-40 hover:-translate-y-[52%] hover:-rotate-6 hover:scale-105 group-hover/stage:-translate-x-[134%] sm:h-[340px] sm:w-[160px] xl:h-[380px] xl:w-[178px]"
        />

        {/* Right fanned phone: Universal Reader */}
        <DeviceFrame
          to="/apps/universal-reader"
          src="/images/apps/screens/universal-raw.webp"
          icon="/images/apps/icons/universal-reader.webp"
          label="Universal Reader"
          alt="Universal Reader Android home interface supporting PDFs, Office files, code, and notebooks"
          className="absolute top-1/2 left-1/2 z-10 h-[280px] w-[132px] translate-x-[28%] -translate-y-[47%] rotate-12 opacity-95 hover:z-40 hover:-translate-y-[52%] hover:rotate-6 hover:scale-105 group-hover/stage:translate-x-[34%] sm:h-[340px] sm:w-[160px] xl:h-[380px] xl:w-[178px]"
        />

        {/* Center hero phone: Ipynb Viewer 3.0 */}
        <DeviceFrame
          to="/apps/ipynb-viewer"
          src="/images/apps/screens/ipynb-raw-5.webp"
          icon="/images/apps/icons/ipynb-viewer.webp"
          label="Ipynb Viewer 3.0"
          alt="Ipynb Viewer 3.0 rendering offline 2D Plotly combo charts, donut charts, and confusion matrix heatmaps on Android"
          className="relative z-30 h-[330px] w-[156px] shadow-[0_28px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/20 hover:-translate-y-2 hover:scale-[1.03] sm:h-[390px] sm:w-[184px] xl:h-[430px] xl:w-[202px]"
        />
      </div>
    </div>
  );
}
