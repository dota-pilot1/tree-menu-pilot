import TreeMenu from "@/components/tree-menu/tree-menu";

export default function Home() {
  return (
    <main className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#f8fafc]">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/40 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-50/20 rounded-full blur-[80px]" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <div className="z-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">
            Tree Menu <span className="text-emerald-500 font-mono tracking-widest text-2xl">PRO</span>
          </h1>
          <p className="text-slate-400 text-sm font-semibold tracking-tight uppercase">
            Light Mode Edition <span className="text-emerald-500/80">✨</span>
          </p>
        </div>
        
        <div className="h-[520px]">
          <TreeMenu />
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="flex gap-4">
            <div className="px-4 py-2 rounded-full glass border border-black/[0.03] flex items-center gap-2 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">UX Focused</span>
            </div>
            <div className="px-4 py-2 rounded-full glass border border-black/[0.03] flex items-center gap-2 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Clean Design</span>
            </div>
          </div>
          <p className="text-[10px] font-mono text-slate-300 uppercase tracking-[0.2em] font-bold">
            Interactive Tree Components
          </p>
        </div>
      </div>
    </main>
  );
}
