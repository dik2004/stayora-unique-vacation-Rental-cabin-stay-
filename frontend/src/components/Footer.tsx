import React from "react";
import { Globe, DollarSign } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-neutral-bg border-t border-neutral-border py-8 px-6 md:px-12 text-sm text-neutral-light mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left side */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
          <span>© 2026 Stayora, Inc.</span>
          <span className="hidden sm:inline">·</span>
          <a href="#" className="hover:underline">Privacy</a>
          <span className="hidden sm:inline">·</span>
          <a href="#" className="hover:underline">Terms</a>
          <span className="hidden sm:inline">·</span>
          <a href="#" className="hover:underline">Sitemap</a>
          <span className="hidden sm:inline">·</span>
          <a href="#" className="hover:underline">UK Modern Slavery Act</a>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 cursor-pointer hover:underline font-semibold text-neutral-dark">
            <Globe size={16} />
            <span>English (US)</span>
          </div>
          <div className="flex items-center gap-1 cursor-pointer hover:underline font-semibold text-neutral-dark">
            <DollarSign size={16} />
            <span>USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
