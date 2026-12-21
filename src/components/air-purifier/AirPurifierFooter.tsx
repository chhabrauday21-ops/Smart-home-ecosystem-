import React from 'react';
import { BrandMark } from '../ui/BrandMark';
import { AIR_PURIFIER_NAV_ITEMS, scrollToProductSection } from '../../data/navigation';
import { AEROVEX_IDENTITY } from '../../data/airPurifierData';
import { getScrollBehavior } from '../../utils/motion';

interface AirPurifierFooterProps {
  onSwitchToWasteSorter: () => void;
}

export const AirPurifierFooter: React.FC<AirPurifierFooterProps> = ({
  onSwitchToWasteSorter,
}) => {
  const scrollToId = (id: string) => {
    scrollToProductSection('air-purifier', id, getScrollBehavior());
  };

  return (
    <footer className="relative bg-[var(--ap-void)] transition-colors duration-300">
      <div aria-hidden="true" className="air-accent-rule w-full opacity-75" />
      <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-6 lg:px-page-margin py-unit-8 md:py-unit-12 space-y-unit-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-unit-6">
          <div className="space-y-unit-2">
            <a
              href="#ap-overview"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: getScrollBehavior() });
              }}
              className="group inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs"
            >
              <BrandMark size="md" productMode="air-purifier" />
            </a>
            <p className="font-body text-body-md text-secondary-text max-w-md leading-relaxed">
              {`NEXA HOME ecosystem (powered by NEXA ai) — ${AEROVEX_IDENTITY.productName} · ${AEROVEX_IDENTITY.modelClassification}.`}
            </p>
          </div>

          <nav
            aria-label="Air Purifier footer navigation"
            className="flex flex-wrap items-center gap-x-unit-5 gap-y-1"
          >
            {AIR_PURIFIER_NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(item.id);
                }}
                className="min-h-[40px] inline-flex items-center rounded-xs px-1 font-body text-body-md text-secondary-text hover:text-[var(--ap-ice)] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onSwitchToWasteSorter}
              className="min-h-[40px] inline-flex items-center rounded-xs px-1 font-body text-body-md text-primary hover:text-[var(--ap-cyan)] hover:underline underline-offset-4 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60"
            >
              Switch to Waste Sorter
            </button>
          </nav>
        </div>

        <div className="pt-unit-4 border-t border-[var(--ap-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-label-sm text-secondary-text">
          <span>
            NEXA HOME · powered by NEXA ai · {AEROVEX_IDENTITY.productName}
          </span>
          <span className="text-[var(--ap-cyan)]/85">
            Blueprint reference only — not lab validated or manufactured
          </span>
        </div>
      </div>
    </footer>
  );
};
