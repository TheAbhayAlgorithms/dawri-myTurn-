import React from "react";

/**
 * Warm flat-vector barbershop scene:
 * green BARBER sign, mirror, barber chair, waiting sofa, price board, and clock.
 */
export function BarbershopIllustration() {
  return (
    <div className="rounded-3xl bg-[#F4EFE6] p-4 border border-[#E7E5E0] shadow-sm">
      <svg
        viewBox="0 0 520 320"
        className="w-full h-auto"
        role="img"
        aria-label="Flat vector barbershop scene"
      >
        {/* Wall & Floor */}
        <rect x="0" y="0" width="520" height="250" rx="20" fill="#FAF8F5" />
        <rect x="0" y="250" width="520" height="70" rx="12" fill="#E8DFD1" />

        {/* Green BARBER Sign */}
        <rect x="165" y="20" width="190" height="42" rx="10" fill="#0B3D2E" />
        <text
          x="260"
          y="47"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="18"
          fontWeight="800"
          letterSpacing="4"
        >
          BARBER
        </text>
        <circle cx="182" cy="41" r="5" fill="#10B981" />
        <circle cx="338" cy="41" r="5" fill="#10B981" />

        {/* Wall Clock (top right) */}
        <circle cx="445" cy="65" r="26" fill="#FFFFFF" stroke="#0B3D2E" strokeWidth="4" />
        <line x1="445" y1="65" x2="445" y2="49" stroke="#0B3D2E" strokeWidth="3" strokeLinecap="round" />
        <line x1="445" y1="65" x2="458" y2="65" stroke="#D4A373" strokeWidth="3" strokeLinecap="round" />

        {/* Price Board (left) */}
        <rect x="36" y="72" width="102" height="106" rx="10" fill="#0B3D2E" />
        <rect x="42" y="78" width="90" height="94" rx="7" fill="none" stroke="#D4A373" strokeWidth="2" />
        <text x="87" y="102" textAnchor="middle" fill="#D4A373" fontSize="11" fontWeight="700">
          PRICES
        </text>
        <text x="52" y="124" fill="#FFFFFF" fontSize="11" fontWeight="600">Cut</text>
        <text x="122" y="124" textAnchor="end" fill="#10B981" fontSize="11" fontWeight="700">$10</text>
        <text x="52" y="144" fill="#FFFFFF" fontSize="11" fontWeight="600">Beard</text>
        <text x="122" y="144" textAnchor="end" fill="#10B981" fontSize="11" fontWeight="700">$5</text>
        <text x="52" y="164" fill="#FFFFFF" fontSize="11" fontWeight="600">Full</text>
        <text x="122" y="164" textAnchor="end" fill="#10B981" fontSize="11" fontWeight="700">$14</text>

        {/* Mirror (center) */}
        <rect x="195" y="82" width="130" height="110" rx="16" fill="#DCEEE7" stroke="#D4A373" strokeWidth="5" />
        <line x1="215" y1="102" x2="242" y2="128" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <line x1="215" y1="120" x2="230" y2="135" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

        {/* Barber Chair (center) */}
        <rect x="248" y="232" width="24" height="32" fill="#6B7280" />
        <rect x="226" y="260" width="68" height="10" rx="5" fill="#374151" />
        <rect x="222" y="182" width="76" height="48" rx="14" fill="#0B3D2E" />
        <rect x="216" y="218" width="88" height="18" rx="8" fill="#14533F" />
        <rect x="240" y="164" width="40" height="18" rx="7" fill="#0B3D2E" />

        {/* Empty Waiting Sofa (right - because customers wait at home!) */}
        <rect x="355" y="196" width="130" height="46" rx="14" fill="#D4A373" />
        <rect x="348" y="216" width="144" height="32" rx="10" fill="#C48F5C" />
        <rect x="364" y="248" width="10" height="14" rx="3" fill="#0B3D2E" />
        <rect x="466" y="248" width="10" height="14" rx="3" fill="#0B3D2E" />

        {/* Floating Live Ticket Badge */}
        <rect x="372" y="128" width="96" height="42" rx="12" fill="#FFFFFF" stroke="#E7E5E0" strokeWidth="2" />
        <circle cx="390" cy="149" r="5" fill="#10B981" />
        <text x="403" y="146" fill="#0B3D2E" fontSize="11" fontWeight="800">No. 14</text>
        <text x="403" y="160" fill="#6B7280" fontSize="9" fontWeight="600">24 min</text>
      </svg>
    </div>
  );
}
