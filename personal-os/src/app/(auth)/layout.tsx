export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-xl font-semibold tracking-tight">Personal OS</p>
        {children}
      </div>
    </main>
  );
}
