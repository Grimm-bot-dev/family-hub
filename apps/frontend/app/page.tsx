import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="text-center max-w-2xl">
          <div className="text-6xl mb-6">👨‍👩‍👧‍👦</div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">FamilyHub</h1>
          <p className="text-xl text-gray-600 mb-8">
            Dein digitaler Familienkalender mit Google-Sync, Kinderaufgaben,
            Streaks und Belohnungen — perfekt für Tablets.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-lg">
              Familie erstellen
            </Link>
            <Link href="/login" className="px-8 py-3 rounded-xl font-semibold text-lg border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 transition-colors">
              Anmelden
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="px-6 py-12 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: '📅', title: 'Kalender', desc: 'Google-Sync + Familienkalender in einem' },
          { icon: '✅', title: 'Aufgaben', desc: 'Kinderaufgaben mit Icons und Tracker' },
          { icon: '🔥', title: 'Streaks', desc: 'Gamifizierte Routinen mit Urlaubspause' },
          { icon: '⭐', title: 'Belohnungen', desc: 'Sterne sammeln und einlösen' },
          { icon: '📱', title: 'Tablet-Modus', desc: 'Kiosk-Oberfläche fürs Familien-Display' },
          { icon: '🛒', title: 'Listen', desc: 'Einkaufsliste, Packliste, Routinen' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="card text-center">
            <div className="text-4xl mb-3">{icon}</div>
            <h3 className="font-bold text-lg mb-1">{title}</h3>
            <p className="text-gray-500 text-sm">{desc}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-400 text-sm">
        FamilyHub PWA — Offline-fähig, installierbar, sicher
      </footer>
    </main>
  );
}
