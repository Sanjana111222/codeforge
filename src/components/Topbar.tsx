import { Link } from "react-router-dom";
import { BrandMark } from "./BrandMark";

export function Topbar({ trailing }: { trailing?: React.ReactNode }) {
  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Codeforge home">
        <span className="brand-mark">
          <BrandMark />
        </span>
        <span>Codeforge</span>
      </Link>
      <div className="topbar-meta">
        {trailing}
        <span className="pill accent">AI coach</span>
      </div>
    </header>
  );
}
