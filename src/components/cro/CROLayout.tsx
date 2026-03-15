import { useState } from "react";
import { CROSidebar } from "./CROSidebar";
import { PortfolioOverview } from "./PortfolioOverview";
import { SiteDetail } from "./SiteDetail";

export function CROLayout() {
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

  return (
    <div className="flex-1 flex overflow-hidden">
      <CROSidebar
        selectedSiteId={selectedSiteId}
        onSelectSite={setSelectedSiteId}
      />
      <div className="flex-1 overflow-auto">
        {selectedSiteId ? (
          <SiteDetail siteId={selectedSiteId} />
        ) : (
          <PortfolioOverview onSelectSite={setSelectedSiteId} />
        )}
      </div>
    </div>
  );
}
