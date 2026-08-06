export default function Loading() {
  return (
    <div
      className="container-shell flex min-h-[60vh] animate-pulse items-center justify-center"
      role="status"
    >
      <p className="text-sm font-medium text-stone-500">
        Loading TalentBridge…
      </p>
    </div>
  );
}
