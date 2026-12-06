import React, { useId, useState } from 'react';
import { CapybaraOutfit } from '../types';
import { CapyMood } from './Capybara2D';

interface Capybara3DProps {
  effectiveMood: CapyMood;
  closedEyes: boolean;
  chewPhase: boolean;
  outfit?: CapybaraOutfit;
  showOrangeOnHead?: boolean;
  wearingSleepMask?: boolean;
  className?: string;
  onClick?: () => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * 3D Plush Capybara strictly modeled after reference image 2 (image_89fb2387.png):
 * Right-facing volumetric plush chestnut capybara with fuzzy texture,
 * lime-green turtle shell backpack + straps, dark velvet snout pad,
 * chill slit eye, stubby paws, chunky sitting thigh, and interactive 3D tilt.
 */
export const Capybara3D: React.FC<Capybara3DProps> = ({
  effectiveMood,
  closedEyes,
  chewPhase,
  outfit,
  showOrangeOnHead = false,
  wearingSleepMask = false,
  className = 'w-56 h-56',
  onClick,
  svgRef,
}) => {
  const uid = useId().replace(/:/g, '');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const furFilterId = `c3dFur-${uid}`;
  const shadowFilterId = `c3dShadow-${uid}`;
  const bodyGradId = `c3dBody-${uid}`;
  const thighGradId = `c3dThigh-${uid}`;
  const snoutGradId = `c3dSnout-${uid}`;
  const pawGradId = `c3dPaw-${uid}`;
  const shellGradId = `c3dShell-${uid}`;
  const strapGradId = `c3dStrap-${uid}`;
  const denimGradId = `c3dDenim-${uid}`;
  const pajamaGradId = `c3dPajama-${uid}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Math.max(-10, Math.min(10, -ny * 10)),
      ry: Math.max(-14, Math.min(14, nx * 14)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: '900px' }}
      className={`inline-flex items-center justify-center ${className}`}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="w-full h-full flex items-center justify-center"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 260 260"
          className={`w-full h-full ${
            onClick ? 'cursor-pointer active:scale-95 transition-transform duration-150' : ''
          }`}
          onClick={onClick}
          role={onClick ? 'button' : undefined}
          aria-label="3D卡皮巴拉"
        >
          <defs>
            {/* Subtle plush fuzz filter for soft stuffed-toy texture */}
            <filter id={furFilterId} x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
            </filter>

            <filter id={shadowFilterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
              <feOffset dx="0" dy="5" result="offsetblur" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.24" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <radialGradient id={bodyGradId} cx="0.44" cy="0.28" r="0.68">
              <stop offset="0%" stopColor="#E69E5B" />
              <stop offset="45%" stopColor="#CC7E3E" />
              <stop offset="82%" stopColor="#A65824" />
              <stop offset="100%" stopColor="#824015" />
            </radialGradient>

            <radialGradient id={thighGradId} cx="0.42" cy="0.32" r="0.65">
              <stop offset="0%" stopColor="#DF9452" />
              <stop offset="60%" stopColor="#BA6B2F" />
              <stop offset="100%" stopColor="#8A4418" />
            </radialGradient>

            <radialGradient id={snoutGradId} cx="0.38" cy="0.35" r="0.68">
              <stop offset="0%" stopColor="#7C3B1E" />
              <stop offset="65%" stopColor="#5C2610" />
              <stop offset="100%" stopColor="#3E1707" />
            </radialGradient>

            <radialGradient id={pawGradId} cx="0.35" cy="0.3" r="0.7">
              <stop offset="0%" stopColor="#78381C" />
              <stop offset="70%" stopColor="#56220D" />
              <stop offset="100%" stopColor="#3A1506" />
            </radialGradient>

            <radialGradient id={shellGradId} cx="0.32" cy="0.32" r="0.72">
              <stop offset="0%" stopColor="#8BF062" />
              <stop offset="55%" stopColor="#58C434" />
              <stop offset="100%" stopColor="#348A1B" />
            </radialGradient>

            <linearGradient id={strapGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8FF268" />
              <stop offset="50%" stopColor="#65D642" />
              <stop offset="100%" stopColor="#46A828" />
            </linearGradient>

            <radialGradient id={denimGradId} cx="0.4" cy="0.3" r="0.72">
              <stop offset="0%" stopColor="#86C4F4" />
              <stop offset="58%" stopColor="#62A5E0" />
              <stop offset="100%" stopColor="#437FB8" />
            </radialGradient>

            <radialGradient id={pajamaGradId} cx="0.4" cy="0.3" r="0.72">
              <stop offset="0%" stopColor="#EAE2FF" />
              <stop offset="58%" stopColor="#D4C6FF" />
              <stop offset="100%" stopColor="#B19CEB" />
            </radialGradient>
          </defs>

          {/* Soft 3D Contact Shadow on Ground */}
          <ellipse cx="136" cy="238" rx="74" ry="12" fill="#B69374" opacity="0.35" />

          {/* Optional Behind-Back DressUp Bodywear: Cape or Angel Wings */}
          {outfit?.body === 'cape' && (
            <g filter={`url(#${shadowFilterId})`}>
              <path
                d="M66 96 C26 126, 16 184, 46 214 C82 224, 130 218, 158 204 Z"
                fill="#FF6E6E"
              />
              <path
                d="M66 106 C38 132, 30 178, 54 202 C84 210, 118 206, 138 194 Z"
                fill="#FF9494"
                opacity="0.72"
              />
            </g>
          )}
          {outfit?.body === 'wings' && (
            <g filter={`url(#${shadowFilterId})`}>
              <path
                d="M58 110 C18 84, 8 118, 28 144 C16 162, 38 184, 68 164 Z"
                fill="#FFFDF7"
              />
              <path
                d="M56 124 C34 114, 24 128, 36 144"
                fill="none"
                stroke="#CDE8F9"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          )}

          <g className="animate-capy-breathe">
            {/* Iconic Lime-Green 3D Turtle Shell Backpack on Left Back (image_89fb2387.png) */}
            {outfit?.body !== 'cape' && outfit?.body !== 'wings' && (
              <g filter={`url(#${shadowFilterId})`}>
                {/* Green backpack outer dome */}
                <path
                  d="M54 78
                     C32 86, 24 122, 28 152
                     C32 172, 46 184, 62 178
                     C68 152, 66 108, 54 78 Z"
                  fill={`url(#${shellGradId})`}
                />
                {/* Plush puffy shell segments */}
                <path
                  d="M48 92 C35 98, 32 122, 36 144 C40 158, 48 166, 56 164"
                  fill="none"
                  stroke="#368E1C"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <ellipse cx="48" cy="100" rx="10" ry="12" fill="#82ED5A" opacity="0.55" />
                <ellipse cx="46" cy="134" rx="11" ry="15" fill="#76E34E" opacity="0.45" />
                <ellipse cx="52" cy="162" rx="9" ry="10" fill="#5CC93A" opacity="0.5" />
              </g>
            )}

            {/* Back Half of Duck Swim Ring (behind body so plush sits inside the ring) */}
            {outfit?.body === 'floatie' && (
              <g transform="rotate(1.5 123 178)" filter={`url(#${shadowFilterId})`}>
                <ellipse cx="123" cy="178" rx="103" ry="33" fill="#E8A825" />
                <path
                  d="M 38 168 Q 123 146 208 168"
                  fill="none"
                  stroke="#FFF3B0"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </g>
            )}

            {/* Far Right Arm Peeking Out (wearing pajama sleeve if pajamas equipped) */}
            <g filter={`url(#${furFilterId})`}>
              <path
                d="M186 112 C206 114, 214 128, 206 138 C198 146, 184 140, 178 130 Z"
                fill={outfit?.body === 'pajamas' ? `url(#${pajamaGradId})` : '#B86B2E'}
              />
              {outfit?.body === 'pajamas' && (
                <path d="M196 116 Q201 126 196 136" fill="none" stroke="#B19CEB" strokeWidth="3.2" strokeLinecap="round" />
              )}
              <ellipse cx="204" cy="127" rx="11" ry="10.5" fill={`url(#${pawGradId})`} />
            </g>

            {/* Far Right Foot Peeking Out */}
            <g filter={`url(#${furFilterId})`}>
              <ellipse cx="210" cy="206" rx="15" ry="10.5" fill={`url(#${pawGradId})`} />
            </g>

            {/* Main Plump Pear/Egg Plush Body & Head (3/4 right facing, image_89fb2387.png) */}
            <g filter={`url(#${furFilterId})`}>
              <path
                d="M114 32
                   C154 28, 192 50, 198 86
                   C202 104, 198 122, 194 140
                   C204 166, 204 196, 186 216
                   C168 232, 120 236, 86 226
                   C54 214, 42 182, 46 142
                   C48 106, 56 64, 78 46
                   C90 36, 102 33, 114 32 Z"
                fill={`url(#${bodyGradId})`}
              />
            </g>

            {/* Soft 3D Fur Sheen & Chest Highlight */}
            <ellipse cx="148" cy="128" rx="34" ry="42" fill="#F0AA68" opacity="0.22" />
            <ellipse cx="128" cy="58" rx="36" ry="20" fill="#F2B275" opacity="0.24" />

            {/* Subtle Fur Tuft Accents on Silhouette */}
            <g stroke="#B86B2F" strokeWidth="2.2" strokeLinecap="round" opacity="0.45">
              <path d="M52 132 L48 136 M50 144 L46 148 M52 162 L49 167" />
              <path d="M124 34 L128 31 M138 35 L142 32" />
              <path d="M196 154 L200 158 M194 176 L198 180" />
            </g>

            {/* Small Fuzzy Dark-Brown Back-Left Ear */}
            <g filter={`url(#${furFilterId})`}>
              <ellipse cx="68" cy="54" rx="13" ry="11.5" fill={`url(#${pawGradId})`} transform="rotate(-28 68 54)" />
              <ellipse cx="69" cy="56" rx="6" ry="5" fill="#3D1708" transform="rotate(-28 69 56)" />
            </g>

            {/* DressUp Torso Coverage: Overalls or Pajamas (hugging x=44..202 full contour) */}
            {outfit?.body === 'overalls' && (
              <g filter={`url(#${shadowFilterId})`}>
                {/* Shoulder straps curving smoothly from neck line (y=110) down into bib */}
                <path d="M84 108 Q92 128 96 152" fill="none" stroke="#4D8CC4" strokeWidth="10.5" strokeLinecap="round" />
                <path d="M168 106 Q168 128 164 148" fill="none" stroke="#4D8CC4" strokeWidth="10.5" strokeLinecap="round" />
                {/* Main denim torso & pant body */}
                <path
                  d="M46 146 Q128 162 197 142 C204 172, 198 206, 178 220 C156 232, 114 234, 82 224 C54 214, 44 182, 46 146 Z"
                  fill={`url(#${denimGradId})`}
                />
                {/* Bib flap & pocket */}
                <path
                  d="M84 146 Q128 156 174 144 L172 162 Q128 172 86 162 Z"
                  fill="#7BBDF0"
                />
                <circle cx="96" cy="153" r="4.2" fill="#FFD166" />
                <circle cx="164" cy="150" r="4.2" fill="#FFD166" />
                <rect x="132" y="166" width="38" height="22" rx="6" fill="#89C4F4" stroke="#4682B4" strokeWidth="2" />
              </g>
            )}
            {outfit?.body === 'pajamas' && (
              <g filter={`url(#${shadowFilterId})`}>
                {/* Full-body lavender onesie hugging chest, shoulders, and belly */}
                <path
                  d="M50 112 Q128 128 197 109 C200 124, 196 136, 194 144 C204 170, 202 204, 182 220 C162 234, 114 234, 82 224 C52 214, 44 182, 46 144 C47 132, 48 120, 50 112 Z"
                  fill={`url(#${pajamaGradId})`}
                />
                {/* Soft collar trim */}
                <path d="M51 113 Q128 128 196 110" fill="none" stroke="#B19CEB" strokeWidth="5.5" strokeLinecap="round" />
                {/* 3/4 right-shifted button placket */}
                <line x1="154" y1="122" x2="154" y2="226" stroke="#A792EA" strokeWidth="3.2" />
                <circle cx="154" cy="142" r="3.8" fill="#FFE082" />
                <circle cx="154" cy="166" r="3.8" fill="#FFE082" />
                <circle cx="154" cy="190" r="3.8" fill="#FFE082" />
                <polygon points="174,158 177,164 184,165 179,170 180,177 174,173 168,177 169,170 164,165 171,164" fill="#FFE082" />
              </g>
            )}

            {/* Plump Sitting Hind Thigh & Dark-Brown Plush Foot (matched to overalls/pajamas if worn!) */}
            <g>
              {/* Soft crescent shadow between thigh and belly */}
              <path
                d="M84 176 C96 154, 134 150, 156 174 C168 188, 166 218, 144 226"
                fill="none"
                stroke={
                  outfit?.body === 'overalls'
                    ? '#356696'
                    : outfit?.body === 'pajamas'
                    ? '#8A73CC'
                    : '#7D3B14'
                }
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.3"
              />
              <g filter={outfit?.body === 'overalls' || outfit?.body === 'pajamas' ? undefined : `url(#${furFilterId})`}>
                <ellipse
                  cx="118"
                  cy="192"
                  rx="44.5"
                  ry="34.5"
                  fill={
                    outfit?.body === 'overalls'
                      ? `url(#${denimGradId})`
                      : outfit?.body === 'pajamas'
                      ? `url(#${pajamaGradId})`
                      : `url(#${thighGradId})`
                  }
                />
                {/* Pant hem cuff accent for overalls/pajamas */}
                {outfit?.body === 'overalls' && (
                  <path
                    d="M126 218 Q144 222 158 212"
                    fill="none"
                    stroke="#437FB8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                )}
                {outfit?.body === 'pajamas' && (
                  <>
                    <path
                      d="M126 218 Q144 222 158 212"
                      fill="none"
                      stroke="#B19CEB"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <polygon points="112,182 115,188 121,189 116.5,193 117.5,199 112,196 106.5,199 107.5,193 103,189 109,188" fill="#FFE082" opacity="0.92" />
                  </>
                )}
              </g>
              <g filter={`url(#${furFilterId})`}>
                <ellipse cx="154" cy="224" rx="20" ry="12" fill={`url(#${pawGradId})`} />
              </g>
            </g>

            {/* Tutu Rendered Over Upper Thigh & Waist (y=154..202) so legs & feet peek cleanly underneath */}
            {outfit?.body === 'tutu' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path
                  d="M46 154 Q126 174 202 152 L216 192 Q194 206 172 194 Q150 208 128 196 Q106 208 84 194 Q62 206 38 192 Z"
                  fill="#FFB3C6"
                />
                <path d="M84 164 Q76 180 70 194" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
                <path d="M128 167 Q128 182 128 196" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
                <path d="M172 164 Q180 180 186 194" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
                <path d="M48 154 Q126 174 200 152" fill="none" stroke="#FFE082" strokeWidth="6" strokeLinecap="round" />
              </g>
            )}

            {/* Iconic Green Turtle Backpack Straps Wrapping Across Body (image_89fb2387.png) */}
            {outfit?.body !== 'cape' && outfit?.body !== 'wings' && (
              <g>
                {/* Soft shadow under straps */}
                <path
                  d="M56 96 Q104 114 134 131"
                  fill="none"
                  stroke="#5E290D"
                  strokeWidth="10"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                <path
                  d="M52 146 Q102 166 138 145"
                  fill="none"
                  stroke="#5E290D"
                  strokeWidth="10"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                {/* Bright green upper shoulder strap */}
                <path
                  d="M56 93 Q104 111 134 129"
                  fill="none"
                  stroke={`url(#${strapGradId})`}
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                {/* Bright green lower waist strap */}
                <path
                  d="M52 143 Q102 164 138 143"
                  fill="none"
                  stroke={`url(#${strapGradId})`}
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                {/* Tiny green strap peek on right chest */}
                <path
                  d="M188 106 Q198 112 198 122"
                  fill="none"
                  stroke={`url(#${strapGradId})`}
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Near Stubby Front Arm with Dark-Brown Velvet Paw Tip (pajama sleeve if wearing pajamas) */}
            <g>
              <ellipse cx="122" cy="144" rx="18" ry="10" fill="#682E12" opacity="0.22" />
              <g filter={outfit?.body === 'pajamas' ? undefined : `url(#${furFilterId})`}>
                <path
                  d="M104 128 C118 124, 138 126, 144 136 C148 146, 134 152, 114 148 C102 146, 98 134, 104 128 Z"
                  fill={outfit?.body === 'pajamas' ? `url(#${pajamaGradId})` : '#CC7D3D'}
                />
                {outfit?.body === 'pajamas' && (
                  <path d="M128 127 Q133 137 128 148" fill="none" stroke="#B19CEB" strokeWidth="3.5" strokeLinecap="round" />
                )}
              </g>
              <g filter={`url(#${furFilterId})`}>
                <ellipse cx="140" cy="138" rx="11" ry="10.5" fill={`url(#${pawGradId})`} />
              </g>
            </g>

            {/* Front Half of Yellow Duck Swim Ring (wraps clearly OUTSIDE 3D body around waist & thighs) */}
            {outfit?.body === 'floatie' && (
              <g transform="rotate(1.5 123 178)" filter={`url(#${shadowFilterId})`}>
                {/* Shadow cast onto lower belly & thighs by the ring */}
                <path
                  d="M 46 170 C 56 190, 88 196, 123 196 C 158 196, 190 190, 200 170"
                  fill="none"
                  stroke="#5E290D"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.22"
                />
                {/* Front inflated yellow crescent wrapping around outside */}
                <path
                  d="M 20 178
                     C 20 169, 34 167, 47 169
                     C 54 186, 86 193, 123 193
                     C 160 193, 192 186, 199 169
                     C 212 167, 226 169, 226 178
                     C 226 205, 180 214, 123 214
                     C 66 214, 20 205, 20 178 Z"
                  fill="#FFD95A"
                />
                {/* Inner soft seam along waist hole */}
                <path
                  d="M 47 169 C 54 186, 86 193, 123 193 C 160 193, 192 186, 199 169"
                  fill="none"
                  stroke="#D99B20"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                {/* 3D plump tube highlight */}
                <path
                  d="M 38 189 Q 123 211 208 189"
                  fill="none"
                  stroke="#FFF7CC"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  opacity="0.88"
                />
                {/* Little duck tail wing on left outer flank */}
                <path
                  d="M 32 160 C 20 153, 16 160, 24 171 Z"
                  fill="#FFD95A"
                />
                {/* Cute 3D duck head perched on front-right outer tube */}
                <circle cx="211" cy="162" r="14.5" fill="#FFE26A" />
                <circle cx="215" cy="159" r="2.4" fill="#4A2E20" />
                <ellipse cx="227" cy="164" rx="7.5" ry="4.4" fill="#FF9233" />
              </g>
            )}

            {/* Cape Front Collar & Gold Clasp (wrapping full neck x=50..196) */}
            {outfit?.body === 'cape' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 105 Q134 124 196 105" fill="none" stroke="#FFD166" strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="158" cy="118" r="7" fill="#FFD166" stroke="#C98A1A" strokeWidth="2" />
              </g>
            )}

            {/* Neckwear (all bands wrap smoothly edge-to-edge from x=49 to x=196) */}
            {outfit?.neck === 'bow' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 104 Q134 124 196 106" fill="none" stroke="#FF9EBB" strokeWidth="4" strokeLinecap="round" />
                <g transform="translate(158, 118) rotate(3)">
                  <polygon points="-20,-10 0,0 -20,10" fill="#FF7EA5" />
                  <polygon points="20,-10 0,0 20,10" fill="#FF7EA5" />
                  <circle cx="0" cy="0" r="6" fill="#FF5C8D" />
                </g>
              </g>
            )}
            {outfit?.neck === 'scarf' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M49 102 Q134 126 197 104 C199 114, 197 120, 194 122 Q134 138 48 118 C46 112, 47 106, 49 102 Z" fill="#FF6B6B" />
                <path d="M162 119 L178 155 L158 159 L148 123 Z" fill="#FF5959" />
              </g>
            )}
            {outfit?.neck === 'flowerLei' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 105 Q134 124 196 106" fill="none" stroke="#76CE74" strokeWidth="3.5" strokeLinecap="round" />
                {[
                  { x: 60, y: 107, c: '#FF8FAB' },
                  { x: 81, y: 113, c: '#FFD166' },
                  { x: 103, y: 117, c: '#8CE08A' },
                  { x: 126, y: 120, c: '#89CFF0' },
                  { x: 149, y: 120, c: '#FF8FAB' },
                  { x: 171, y: 116, c: '#FFD166' },
                  { x: 190, y: 109, c: '#8CE08A' },
                ].map((fl, i) => (
                  <g key={i} transform={`translate(${fl.x}, ${fl.y})`}>
                    <circle cx="0" cy="-5" r="4.5" fill={fl.c} />
                    <circle cx="5" cy="0" r="4.5" fill={fl.c} />
                    <circle cx="0" cy="5" r="4.5" fill={fl.c} />
                    <circle cx="-5" cy="0" r="4.5" fill={fl.c} />
                    <circle cx="0" cy="0" r="3" fill="#FFFDF7" />
                  </g>
                ))}
              </g>
            )}
            {outfit?.neck === 'bell' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 104 Q134 124 196 106" fill="none" stroke="#FF6B8B" strokeWidth="7.5" strokeLinecap="round" />
                <circle cx="158" cy="124" r="9.5" fill="#FFD166" />
                <circle cx="158" cy="127" r="2.4" fill="#682E12" />
              </g>
            )}
            {outfit?.neck === 'bib' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 104 Q134 122 196 105" fill="none" stroke="#F4D37E" strokeWidth="5.5" strokeLinecap="round" />
                <path
                  d="M126 114 Q158 124 188 112 C194 134, 178 150, 158 150 C138 150, 122 134, 126 114 Z"
                  fill="#FFF4C2"
                />
                <polygon points="158,124 161,130 167,131 162.5,135 163.5,141 158,138 152.5,141 153.5,135 149,131 155,130" fill="#FF9E6D" />
              </g>
            )}
            {outfit?.neck === 'tie' && (
              <g filter={`url(#${shadowFilterId})`}>
                <path d="M50 104 Q134 122 196 105" fill="none" stroke="#5AA7D4" strokeWidth="5.5" strokeLinecap="round" />
                <polygon points="151,114 165,114 162,124 154,124" fill="#4692C2" />
                <polygon points="154,124 162,124 168,150 158,159 148,150" fill="#6EC1F0" />
              </g>
            )}

            {/* 3D Velvet Dark-Brown Snout Pad (Right-Front Face, image_89fb2387.png) */}
            <g filter={`url(#${furFilterId})`}>
              <path
                d="M156 58
                   C176 54, 198 64, 202 82
                   C206 100, 194 114, 174 114
                   C158 114, 150 100, 148 84
                   C147 70, 150 60, 156 58 Z"
                fill={`url(#${snoutGradId})`}
              />
            </g>

            {/* Nostrils & Fine Mouth Line on Snout Pad */}
            <ellipse cx="182" cy="72" rx="3.4" ry="2.2" fill="#230B03" transform="rotate(-24 182 72)" />
            <ellipse cx="195" cy="74" rx="3.2" ry="2.1" fill="#230B03" transform="rotate(24 195 74)" />
            <line x1="187" y1="80" x2="187" y2="96" stroke="#2D1106" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M182 97 Q187 93 192 97" fill="none" stroke="#2D1106" strokeWidth="2.2" strokeLinecap="round" />

            {/* Animated Plush Mouth when eating/yawning/laughing/singing */}
            {effectiveMood === 'yawning' && (
              <ellipse cx="185" cy="100" rx="8.5" ry="9.5" fill="#F07B84" stroke="#3D1707" strokeWidth="2.5" />
            )}
            {effectiveMood === 'eating' && (
              <ellipse
                cx="185"
                cy="99"
                rx={chewPhase ? 8.5 : 5}
                ry={chewPhase ? 6.5 : 3}
                fill="#F07B84"
                stroke="#3D1707"
                strokeWidth="2.5"
              />
            )}
            {effectiveMood === 'laughing' && (
              <path
                d="M174 96 Q185 94 196 96 Q194 109 185 109 Q176 109 174 96 Z"
                fill="#FF7B89"
                stroke="#3D1707"
                strokeWidth="2.4"
              />
            )}
            {effectiveMood === 'singing' && (
              <circle cx="185" cy="99" r="6.5" fill="#F07B84" stroke="#3D1707" strokeWidth="2.4" />
            )}

            {/* Soft Warm Blush */}
            {(effectiveMood === 'happy' || effectiveMood === 'laughing' || effectiveMood === 'bathing') && (
              <ellipse cx="122" cy="92" rx="14" ry="8" fill="#FF8C82" opacity="0.45" />
            )}

            {/* 3D Chill Slit Eye (image_89fb2387.png) */}
            {effectiveMood === 'happy' || effectiveMood === 'laughing' || effectiveMood === 'bathing' ? (
              <path
                d="M108 75 Q118 65 128 75"
                fill="none"
                stroke="#1C0D06"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            ) : closedEyes ? (
              <path
                d="M108 74 Q118 77 128 73"
                fill="none"
                stroke="#1C0D06"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M109 74 Q118 71 127 73"
                fill="none"
                stroke="#1C0D06"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
            )}

            {/* 3D Eyewear Options (3/4 right foreshortened fit, temple arm tucked cleanly behind ear at 69, 57) */}
            {outfit?.eyewear === 'sunglasses' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="70" y1="58" x2="101" y2="69" stroke="#3D2C2E" strokeWidth="4" strokeLinecap="round" />
                <rect x="99" y="59" width="38" height="23" rx="8" fill="#2A2124" stroke="#FFD166" strokeWidth="3" />
                <rect x="145" y="59" width="27" height="21" rx="8" fill="#2A2124" stroke="#FFD166" strokeWidth="3" />
                <path d="M137 68 Q141 64 145 68" fill="none" stroke="#FFD166" strokeWidth="3.5" />
              </g>
            )}
            {outfit?.eyewear === 'roundGlasses' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="70" y1="58" x2="102" y2="70" stroke="#7A4E32" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="118" cy="72" r="15.5" fill="#E3F6FF" fillOpacity="0.28" stroke="#7A4E32" strokeWidth="3.5" />
                <ellipse cx="158" cy="70" rx="11.5" ry="13.5" fill="#E3F6FF" fillOpacity="0.28" stroke="#7A4E32" strokeWidth="3.5" />
                <path d="M133.5 70 Q140 66 146.5 70" fill="none" stroke="#7A4E32" strokeWidth="3.5" />
              </g>
            )}
            {outfit?.eyewear === 'heartGlasses' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="70" y1="58" x2="103" y2="67" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" />
                <path
                  d="M118 84 C103 75, 100 63, 108 60 C112 58, 116 61, 118 64 C120 61, 124 58, 128 60 C136 63, 133 75, 118 84 Z"
                  fill="#FF7EA5"
                  fillOpacity="0.85"
                  stroke="#FFFDF7"
                  strokeWidth="2.5"
                />
                <path
                  d="M158 81 C147 73, 144 62, 150 59 C154 57, 156 60, 158 63 C160 60, 162 57, 166 59 C172 62, 169 73, 158 81 Z"
                  fill="#FF7EA5"
                  fillOpacity="0.85"
                  stroke="#FFFDF7"
                  strokeWidth="2.5"
                />
                <path d="M133 67 Q140 63 147 67" fill="none" stroke="#FFFDF7" strokeWidth="3.2" />
              </g>
            )}
            {outfit?.eyewear === 'starMask' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="70" y1="58" x2="105" y2="67" stroke="#E6A124" strokeWidth="3.2" strokeLinecap="round" />
                <polygon points="118,56 123,66 134,67 126,74 128,85 118,79 108,85 110,74 102,67 113,66" fill="#FFD166" stroke="#E6A124" strokeWidth="2.2" />
                <polygon points="158,56 162,65 170,66 164,72 165,81 158,76 151,81 152,72 146,66 154,65" fill="#FFD166" stroke="#E6A124" strokeWidth="2.2" />
                <path d="M132 69 Q140 65 148 69" fill="none" stroke="#E6A124" strokeWidth="3" />
              </g>
            )}
            {outfit?.eyewear === 'catEye' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="70" y1="58" x2="103" y2="69" stroke="#E05D84" strokeWidth="3.2" strokeLinecap="round" />
                <polygon points="103,64 108,52 118,60" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.2" strokeLinejoin="round" />
                <polygon points="170,63 166,52 157,59" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.2" strokeLinejoin="round" />
                <ellipse cx="118" cy="72" rx="16" ry="11.5" fill="#FFF0F5" fillOpacity="0.42" stroke="#E05D84" strokeWidth="3.4" />
                <ellipse cx="158" cy="70" rx="11.5" ry="10.5" fill="#FFF0F5" fillOpacity="0.42" stroke="#E05D84" strokeWidth="3.4" />
                <path d="M134 70 Q140 66 146.5 70" fill="none" stroke="#E05D84" strokeWidth="3.2" />
              </g>
            )}
            {outfit?.eyewear === 'goggles' && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="69" y1="58" x2="99" y2="69" stroke="#5AA7D4" strokeWidth="5.2" strokeLinecap="round" />
                <rect x="97" y="57" width="40" height="26" rx="11" fill="#9EE8F5" fillOpacity="0.55" stroke="#4BA3C7" strokeWidth="3.8" />
                <rect x="145" y="58" width="28" height="23" rx="10" fill="#9EE8F5" fillOpacity="0.55" stroke="#4BA3C7" strokeWidth="3.8" />
                <path d="M137 69 H145" stroke="#4BA3C7" strokeWidth="4.5" />
              </g>
            )}

            {/* Eye-Care Guardian Sleeping Eye Mask */}
            {wearingSleepMask && (
              <g filter={`url(#${shadowFilterId})`}>
                <line x1="69" y1="58" x2="100" y2="69" stroke="#8E74DB" strokeWidth="4.8" strokeLinecap="round" />
                <path
                  d="M97 68 C97 58, 126 57, 136 65 Q141 68 146 65 C154 57, 174 58, 174 68 C176 81, 164 85, 152 82 C146 80, 142 77, 138 77 C134 77, 128 82, 118 84 C104 86, 95 80, 97 68 Z"
                  fill="#B9A6FA"
                  stroke="#7A60C9"
                  strokeWidth="2.8"
                />
                <path d="M107 72 Q117 78 127 72" fill="none" stroke="#4A357A" strokeWidth="3" strokeLinecap="round" />
                <path d="M139 65 C136 66, 135 69, 136 71 C137 73, 139 74, 142 73 C139 73, 138 71, 138 69 C138 67, 138 66, 139 65 Z" fill="#FFE680" />
              </g>
            )}

            {/* Onsen Yuzu Orange on 3D Head if explicitly requested */}
            {showOrangeOnHead && !outfit?.headwear && (
              <g transform="translate(126, 22)" filter={`url(#${shadowFilterId})`}>
                <circle cx="0" cy="4" r="14" fill="#FFA64D" />
                <circle cx="-4.5" cy="-1" r="4" fill="#FFD394" opacity="0.7" />
                <path d="M0 -9 C3 -14, 11 -15, 15 -11 C11 -6, 4 -6, 0 -9 Z" fill="#68B96B" />
              </g>
            )}

            {/* 6 Headwear Options (seated flush on 3D dome at 124, 31 & flower beside ear at 86, 44) */}
            {outfit?.headwear === 'straw' && (
              <g transform="translate(124, 31) rotate(3)" filter={`url(#${shadowFilterId})`}>
                <ellipse cx="0" cy="8" rx="52" ry="12" fill="#F4D37E" stroke="#D9A84E" strokeWidth="2.5" />
                <path d="M-26 6 C-24 -20, 24 -20, 26 6 Q0 11 -26 6 Z" fill="#F7DC94" stroke="#D9A84E" strokeWidth="2.5" />
                <path d="M-25 2 Q0 8 25 2" fill="none" stroke="#FF7B7B" strokeWidth="5.5" />
              </g>
            )}
            {outfit?.headwear === 'crown' && (
              <g transform="translate(124, 29) rotate(2)" filter={`url(#${shadowFilterId})`}>
                <path
                  d="M-24 10 L-28 -14 L-12 -2 L0 -20 L12 -2 L28 -14 L24 10 Q0 15 -24 10 Z"
                  fill="#FFD166"
                  stroke="#E6A124"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="-12" cy="0" r="3.2" fill="#FF6B8B" />
                <circle cx="0" cy="-6" r="3.6" fill="#63C5DA" />
                <circle cx="12" cy="0" r="3.2" fill="#FF6B8B" />
              </g>
            )}
            {outfit?.headwear === 'beret' && (
              <g transform="translate(122, 31)" filter={`url(#${shadowFilterId})`}>
                <ellipse cx="0" cy="0" rx="36" ry="13.5" fill="#FF7B8A" transform="rotate(-8)" />
                <path d="M-2 -13 Q2 -22 8 -18" fill="none" stroke="#D95365" strokeWidth="3.8" strokeLinecap="round" />
              </g>
            )}
            {outfit?.headwear === 'flower' && (
              <g transform="translate(86, 44)" filter={`url(#${shadowFilterId})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-9.5"
                    rx="6.2"
                    ry="9"
                    fill="#FFA6C9"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="5.2" fill="#FFD166" />
              </g>
            )}
            {outfit?.headwear === 'party' && (
              <g transform="translate(124, 31) rotate(3)" filter={`url(#${shadowFilterId})`}>
                <path d="M-22 10 L0 -32 L22 10 Q0 15 -22 10 Z" fill="#89CFF0" />
                <circle cx="-6" cy="-4" r="3" fill="#FFD166" />
                <circle cx="6" cy="-12" r="3" fill="#FF8FAB" />
                <circle cx="0" cy="-33" r="6.5" fill="#FFD166" />
              </g>
            )}
            {outfit?.headwear === 'ribbon' && (
              <g transform="translate(124, 33) rotate(2)" filter={`url(#${shadowFilterId})`}>
                <path d="M-44 15 Q0 -6 44 13" fill="none" stroke="#FF8FAB" strokeWidth="5.5" strokeLinecap="round" />
                <ellipse cx="-20" cy="-13" rx="7.5" ry="18" fill="#FFF7F8" stroke="#FF8FAB" strokeWidth="2.5" transform="rotate(-12 -20 -13)" />
                <ellipse cx="-20" cy="-13" rx="3.8" ry="11" fill="#FFB8C9" transform="rotate(-12 -20 -13)" />
                <ellipse cx="20" cy="-13" rx="7.5" ry="18" fill="#FFF7F8" stroke="#FF8FAB" strokeWidth="2.5" transform="rotate(12 20 -13)" />
                <ellipse cx="20" cy="-13" rx="3.8" ry="11" fill="#FFB8C9" transform="rotate(12 20 -13)" />
              </g>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
};
