export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-sm text-gray-500 flex flex-col sm:flex-row justify-between gap-4">
        <p>© {new Date().getFullYear()} Atlas Market — Le marché en ligne de l&apos;Algérie.</p>
        <p>Paiement à la livraison disponible dans les 58 wilayas.</p>
      </div>
    </footer>
  );
}
