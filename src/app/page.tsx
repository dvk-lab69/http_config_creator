import VpnGenerator from "./components/VpnGenerator";

export default function Home() {
  return (
    <main className="relative flex-1 flex flex-col items-center justify-center">
      {/* Animated background */}
      <div className="gradient-bg" />
      <div className="grid-pattern" />

      {/* Main content */}
      <VpnGenerator />
    </main>
  );
}
