import { SeasonSelector } from "@/components/seasonal/SeasonSelector";
import React from "react";

export const Navigation: React.FC = () => {
  return (
    <nav className="site-nav">
      <div className="site-nav__inner">
        <a href="/" className="site-nav__brand" aria-label="Roamstead home">
          <span className="site-nav__logo" aria-hidden="true" />
        </a>

        <SeasonSelector />

        <div className="site-nav__right">
          <div className="site-nav__desktop-links">
            <a href="/properties">Properties</a>
          </div>
          <a href="/book" className="site-nav__action site-nav__action--book">
            Book direct
          </a>
        </div>
      </div>
    </nav>
  );
};
