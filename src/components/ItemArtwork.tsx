import React from 'react';
import type { CategoryId } from '../types/reclaim';

interface ItemArtworkProps {
  itemId?: string;
  category: CategoryId;
  color?: string;
  photoUrl?: string;
  alt: string;
  className?: string;
}

export const ItemArtwork: React.FC<ItemArtworkProps> = ({
  itemId,
  category,
  photoUrl,
  alt,
  className = '',
}) => {
  if (photoUrl) {
    return (
      <div className={`artwork-frame ${className}`}>
        <img src={photoUrl} alt={alt} className="artwork-photo" />
      </div>
    );
  }

  return (
    <div className={`artwork-frame ${className}`} role="img" aria-label={alt}>
      <svg viewBox="0 0 360 270" className="artwork-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="studio-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F2EC" />
            <stop offset="68%" stopColor="#ECE7DE" />
            <stop offset="100%" stopColor="#E4DED3" />
          </linearGradient>
          <radialGradient id="floor-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(28, 36, 40, 0.20)" />
            <stop offset="70%" stopColor="rgba(28, 36, 40, 0.06)" />
            <stop offset="100%" stopColor="rgba(28, 36, 40, 0)" />
          </radialGradient>
          <linearGradient id="steel-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B8C1C8" />
            <stop offset="28%" stopColor="#EFF2F5" />
            <stop offset="55%" stopColor="#D3D9DF" />
            <stop offset="85%" stopColor="#9FA9B2" />
            <stop offset="100%" stopColor="#C8CFD6" />
          </linearGradient>
          <linearGradient id="navy-canvas" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#26436A" />
            <stop offset="55%" stopColor="#1B3252" />
            <stop offset="100%" stopColor="#142640" />
          </linearGradient>
          <linearGradient id="leather-tan" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C98A55" />
            <stop offset="100%" stopColor="#9E6234" />
          </linearGradient>
        </defs>

        <rect width="360" height="270" fill="url(#studio-bg)" />
        <line x1="0" y1="198" x2="360" y2="198" stroke="#DDD6C9" strokeWidth="1" />
        <ellipse cx="180" cy="212" rx="92" ry="18" fill="url(#floor-shadow)" />

        {(itemId === 'found-navy-backpack' || itemId === 'lost-navy-backpack') && (
          <g>
            {/* Top carry loop */}
            <path
              d="M156 54 C156 36, 204 36, 204 54"
              fill="none"
              stroke="#142640"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Side mesh pocket */}
            <path
              d="M235 128 L254 134 C258 136, 260 142, 259 152 L254 196 C252 204, 245 207, 236 206 Z"
              fill="#192D49"
              stroke="#111F33"
              strokeWidth="1.5"
            />
            <path
              d="M240 144 L256 148 M240 158 L256 162 M240 172 L254 176 M240 186 L252 189"
              stroke="#4D688C"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            {/* Main backpack body */}
            <rect
              x="112"
              y="54"
              width="136"
              height="160"
              rx="34"
              fill="url(#navy-canvas)"
              stroke="#111F33"
              strokeWidth="1.8"
            />
            {/* Upper seam */}
            <path
              d="M117 104 Q180 94 243 104"
              fill="none"
              stroke="#345682"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            {/* Leather zipper pulls on top seam */}
            <rect x="174" y="92" width="6" height="15" rx="2" fill="url(#leather-tan)" />
            <rect x="184" y="92" width="6" height="15" rx="2" fill="url(#leather-tan)" />
            {/* Front pocket */}
            <rect
              x="128"
              y="128"
              width="104"
              height="72"
              rx="14"
              fill="#1E385C"
              stroke="#122238"
              strokeWidth="1.5"
            />
            <line x1="136" y1="145" x2="224" y2="145" stroke="#0F1C2E" strokeWidth="2.5" />
            <rect x="206" y="143" width="12" height="6" rx="2" fill="url(#leather-tan)" transform="rotate(14 206 143)" />
            {/* Subtle woven patch */}
            <rect x="166" y="162" width="28" height="16" rx="3" fill="#B57B4C" opacity="0.85" />
          </g>
        )}

        {itemId === 'found-navy-duffel' && (
          <g>
            {/* Cylindrical duffel body */}
            <rect
              x="66"
              y="108"
              width="228"
              height="100"
              rx="42"
              fill="url(#navy-canvas)"
              stroke="#111F33"
              strokeWidth="1.8"
            />
            {/* Side end panel */}
            <ellipse cx="268" cy="158" rx="24" ry="48" fill="#162944" stroke="#101D30" strokeWidth="1.5" />
            {/* Black webbing straps */}
            <rect x="122" y="108" width="14" height="99" fill="#1E242B" />
            <rect x="218" y="108" width="14" height="99" fill="#1E242B" />
            <path
              d="M129 108 C129 66, 225 66, 225 108"
              fill="none"
              stroke="#1E242B"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <rect x="162" y="72" width="32" height="14" rx="5" fill="#2E3640" />
            {/* Top zipper */}
            <line x1="94" y1="126" x2="242" y2="126" stroke="#0E1A2B" strokeWidth="3" />
          </g>
        )}

        {(itemId === 'found-silver-bottle' || itemId === 'lost-silver-bottle') && (
          <g>
            {/* Black loop cap */}
            <path
              d="M158 58 C144 58, 142 36, 162 36 L194 36 C206 36, 206 54, 198 58"
              fill="none"
              stroke="#20252A"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <rect x="155" y="54" width="50" height="22" rx="4" fill="#23282E" />
            <rect x="159" y="76" width="42" height="7" fill="#9DA6AF" />
            {/* Bottle shoulder & body */}
            <path
              d="M159 83 C148 90, 144 102, 144 114 L144 205 C144 213, 150 218, 160 218 L200 218 C210 218, 216 213, 216 205 L216 114 C216 102, 212 90, 201 83 Z"
              fill="url(#steel-body)"
              stroke="#8C969F"
              strokeWidth="1.5"
            />
            {/* Subtle highlight & small lower scuff */}
            <line x1="158" y1="100" x2="158" y2="206" stroke="#FFFFFF" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
            <path d="M192 192 L202 196" stroke="#6E7780" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </g>
        )}

        {itemId === 'found-keys-fob' && (
          <g transform="translate(8, 8)">
            {/* Tan leather fob */}
            <path
              d="M108 118 L170 96 C182 92, 193 102, 189 114 L168 166 C164 176, 152 178, 142 174 L104 148 C96 142, 98 122, 108 118 Z"
              fill="url(#leather-tan)"
              stroke="#7E4C25"
              strokeWidth="1.5"
            />
            <path
              d="M112 123 L167 103 L180 112 L160 163 L145 167 L110 142 Z"
              fill="none"
              stroke="#E3B387"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            {/* Split steel ring */}
            <circle cx="185" cy="116" r="22" fill="none" stroke="#8C959E" strokeWidth="5" />
            <circle cx="185" cy="116" r="22" fill="none" stroke="#DFE4E8" strokeWidth="1.5" />
            {/* Brass key 1 */}
            <g transform="rotate(24 198 124)">
              <circle cx="212" cy="124" r="14" fill="#D4A64A" stroke="#9B7224" strokeWidth="1.5" />
              <circle cx="212" cy="124" r="4" fill="#ECE7DE" />
              <path d="M226 120 L276 120 L276 128 L266 128 L262 124 L256 129 L248 125 L242 129 L226 129 Z" fill="#D4A64A" stroke="#9B7224" strokeWidth="1.2" />
            </g>
            {/* Silver key 2 */}
            <g transform="rotate(52 195 130)">
              <circle cx="210" cy="130" r="13" fill="#C9D0D6" stroke="#7E8790" strokeWidth="1.5" />
              <circle cx="210" cy="130" r="3.5" fill="#ECE7DE" />
              <path d="M223 126 L268 126 L268 134 L258 134 L253 130 L246 135 L238 131 L223 134 Z" fill="#C9D0D6" stroke="#7E8790" strokeWidth="1.2" />
            </g>
            {/* Brass key 3 */}
            <g transform="rotate(-12 200 116)">
              <circle cx="214" cy="116" r="12" fill="#C5943B" stroke="#8C6520" strokeWidth="1.4" />
              <path d="M226 113 L266 113 L266 120 L254 120 L248 117 L240 121 L226 120 Z" fill="#C5943B" stroke="#8C6520" strokeWidth="1.2" />
            </g>
          </g>
        )}

        {itemId === 'found-tortoise-glasses' && (
          <g>
            {/* Charcoal felt sleeve */}
            <rect
              x="74"
              y="134"
              width="126"
              height="68"
              rx="10"
              fill="#555A60"
              stroke="#3B3F45"
              strokeWidth="1.5"
              transform="rotate(-8 137 168)"
            />
            <path
              d="M78 142 L196 126"
              stroke="#7A8087"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Tortoiseshell glasses */}
            <g transform="translate(26, -8)">
              {/* Arms */}
              <path d="M116 112 L162 82 L192 84" fill="none" stroke="#5A3318" strokeWidth="5" strokeLinecap="round" />
              <path d="M248 112 L274 84 L296 86" fill="none" stroke="#5A3318" strokeWidth="5" strokeLinecap="round" />
              {/* Left lens & frame */}
              <rect x="114" y="106" width="56" height="44" rx="16" fill="rgba(255,255,255,0.45)" stroke="#6B3D1D" strokeWidth="6" />
              <circle cx="126" cy="116" r="3" fill="#C97D3B" opacity="0.7" />
              <circle cx="158" cy="140" r="3.5" fill="#C97D3B" opacity="0.7" />
              {/* Bridge */}
              <path d="M170 120 Q182 112 194 120" fill="none" stroke="#6B3D1D" strokeWidth="5.5" strokeLinecap="round" />
              {/* Right lens & frame */}
              <rect x="194" y="106" width="56" height="44" rx="16" fill="rgba(255,255,255,0.45)" stroke="#6B3D1D" strokeWidth="6" />
              <circle cx="206" cy="118" r="3.5" fill="#C97D3B" opacity="0.7" />
              <circle cx="238" cy="138" r="3" fill="#C97D3B" opacity="0.7" />
              {/* Lens glare */}
              <line x1="126" y1="118" x2="140" y2="136" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
              <line x1="206" y1="118" x2="220" y2="136" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
            </g>
          </g>
        )}

        {itemId === 'found-earbuds-case' && (
          <g>
            {/* Matte charcoal rounded pebble case */}
            <rect
              x="128"
              y="96"
              width="104"
              height="112"
              rx="36"
              fill="#272B30"
              stroke="#16181C"
              strokeWidth="1.8"
            />
            {/* Lid seam */}
            <path d="M128 134 Q180 139 232 134" fill="none" stroke="#121417" strokeWidth="2.2" />
            {/* Tiny status dot */}
            <circle cx="180" cy="154" r="3" fill="#7D8790" />
            {/* Soft matte highlight */}
            <path
              d="M144 114 C154 106, 178 106, 198 108"
              fill="none"
              stroke="#454B53"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {itemId === 'lost-blue-umbrella' && (
          <g transform="rotate(-12 180 150)">
            {/* Maple wooden handle */}
            <path
              d="M84 152 L114 152"
              stroke="#C99B68"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path d="M76 154 C62 162, 64 176, 80 174" fill="none" stroke="#4D5F70" strokeWidth="2.2" />
            {/* Folded slate-blue canopy */}
            <path
              d="M114 137 L262 142 C272 143, 276 148, 276 152 C276 156, 272 161, 262 162 L114 167 Z"
              fill="#466382"
              stroke="#2C4157"
              strokeWidth="1.5"
            />
            <line x1="122" y1="147" x2="262" y2="149" stroke="#5B7B9E" strokeWidth="1.5" />
            <line x1="122" y1="157" x2="262" y2="155" stroke="#314861" strokeWidth="1.5" />
            {/* Wrap strap */}
            <rect x="172" y="137" width="16" height="30" rx="2" fill="#2F465E" />
            {/* Tip */}
            <rect x="275" y="149" width="12" height="6" rx="2" fill="#8C959E" />
          </g>
        )}

        {/* Generic fallback artwork for newly created items without uploaded photo */}
        {![
          'found-navy-backpack',
          'lost-navy-backpack',
          'found-navy-duffel',
          'found-silver-bottle',
          'lost-silver-bottle',
          'found-keys-fob',
          'found-tortoise-glasses',
          'found-earbuds-case',
          'lost-blue-umbrella',
        ].includes(itemId ?? '') && (
          <g>
            {category === 'bags' && (
              <g>
                <path d="M158 58 C158 40, 202 40, 202 58" fill="none" stroke="#2B486B" strokeWidth="8" strokeLinecap="round" />
                <rect x="118" y="58" width="124" height="150" rx="28" fill="#2B486B" stroke="#1B3048" strokeWidth="1.8" />
                <rect x="134" y="128" width="92" height="64" rx="12" fill="#233C59" stroke="#16273B" strokeWidth="1.5" />
              </g>
            )}
            {category === 'bottles' && (
              <g>
                <rect x="158" y="56" width="44" height="20" rx="4" fill="#2A3036" />
                <rect x="148" y="76" width="64" height="136" rx="18" fill="url(#steel-body)" stroke="#8B959E" strokeWidth="1.5" />
              </g>
            )}
            {category === 'keys' && (
              <g>
                <circle cx="152" cy="140" r="24" fill="none" stroke="#8C959E" strokeWidth="5" />
                <path d="M174 136 L246 136 L246 146 L232 146 L226 141 L218 147 L206 142 L174 146 Z" fill="#D4A64A" stroke="#9B7224" strokeWidth="1.5" />
              </g>
            )}
            {category === 'glasses' && (
              <g>
                <rect x="108" y="114" width="56" height="44" rx="16" fill="rgba(255,255,255,0.4)" stroke="#4C3B2E" strokeWidth="6" />
                <path d="M164 128 Q180 120 196 128" fill="none" stroke="#4C3B2E" strokeWidth="5" />
                <rect x="196" y="114" width="56" height="44" rx="16" fill="rgba(255,255,255,0.4)" stroke="#4C3B2E" strokeWidth="6" />
              </g>
            )}
            {category === 'electronics' && (
              <g>
                <rect x="122" y="96" width="116" height="110" rx="22" fill="#2A2F36" stroke="#16181C" strokeWidth="1.8" />
                <circle cx="180" cy="152" r="10" fill="#464E59" />
              </g>
            )}
            {category === 'umbrella' && (
              <g>
                <path d="M110 144 L264 144" stroke="#45617D" strokeWidth="22" strokeLinecap="round" />
                <path d="M84 144 L112 144" stroke="#C99B68" strokeWidth="14" strokeLinecap="round" />
              </g>
            )}
            {category === 'other' && (
              <g>
                <rect x="120" y="98" width="120" height="104" rx="18" fill="#5D736F" stroke="#3D4E4B" strokeWidth="1.5" />
                <line x1="144" y1="136" x2="216" y2="136" stroke="#E5ECEA" strokeWidth="3" strokeLinecap="round" />
                <line x1="144" y1="154" x2="196" y2="154" stroke="#E5ECEA" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
