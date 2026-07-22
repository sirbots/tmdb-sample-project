/** The shared "nothing to show here" card used by the discover and favorites views. */
export default function EmptyState({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="rounded-2xl bg-paper p-10 text-center text-warm shadow-card">
      {children}
    </p>
  );
}
