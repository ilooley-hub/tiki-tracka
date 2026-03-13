import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center stadium-glow">
      <h1 className="font-display text-6xl text-gold mb-4">404</h1>
      <p className="text-muted-foreground font-body mb-6">
        You've wandered offside, mate. Nothing to see here.
      </p>
      <Link
        to="/"
        className="px-6 py-3 bg-gold/10 border border-gold text-gold font-display uppercase text-sm rounded-lg hover:bg-gold/20 transition-all"
      >
        Back to Kick Off
      </Link>
    </div>
  );
}
