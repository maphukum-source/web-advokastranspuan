export function QuickExitCamouflage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-[#0f172a]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold tracking-tight text-[#0f172a]">
            Prakiraan Cuaca Nusantara
          </span>
          <span className="text-xs text-[#64748b]">Pembaruan Harian</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10">
        <section className="rounded-lg border border-[#e2e8f0] bg-white p-6 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748b]">
            Jakarta Pusat · Hari Ini
          </p>
          <div className="mt-3 flex flex-wrap items-baseline gap-4">
            <span className="text-5xl font-semibold tabular-nums">30°C</span>
            <span className="text-base text-[#334155]">Cerah Berawan</span>
          </div>
          <p className="mt-3 text-sm text-[#64748b]">
            Kelembapan 72% · Angin 11 km/jam dari Timur Laut · Indeks UV Sedang
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#e2e8f0] pt-5 sm:grid-cols-4">
            {[
              { time: 'Siang', temp: '31°C', cond: 'Cerah berawan' },
              { time: 'Sore', temp: '28°C', cond: 'Berawan ringan' },
              { time: 'Malam', temp: '26°C', cond: 'Berawan' },
              { time: 'Esok Pagi', temp: '27°C', cond: 'Cerah' },
            ].map((slot) => (
              <div key={slot.time} className="rounded border border-[#f1f5f9] bg-[#f8fafc] p-3">
                <p className="text-xs font-medium text-[#64748b]">{slot.time}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{slot.temp}</p>
                <p className="text-xs text-[#475569]">{slot.cond}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { city: 'Bandung', temp: '24°C', desc: 'Sejuk berawan' },
            { city: 'Surabaya', temp: '32°C', desc: 'Cerah' },
            { city: 'Yogyakarta', temp: '29°C', desc: 'Cerah berawan' },
          ].map((c) => (
            <div
              key={c.city}
              className="rounded-lg border border-[#e2e8f0] bg-white p-4"
            >
              <p className="text-sm font-semibold">{c.city}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{c.temp}</p>
              <p className="text-xs text-[#64748b]">{c.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
