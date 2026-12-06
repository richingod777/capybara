import React, { useId } from 'react';
import { CapybaraOutfit } from '../types';

export type CapyMood =
  | 'idle'
  | 'happy'
  | 'eating'
  | 'yawning'
  | 'singing'
  | 'bathing'
  | 'sleepy'
  | 'laughing';

interface CapybaraModelProps {
  effectiveMood: CapyMood;
  closedEyes: boolean;
  chewPhase: boolean;
  outfit?: CapybaraOutfit;
  showOrangeOnHead?: boolean;
  hideDefaultOrange?: boolean;
  wearingSleepMask?: boolean;
  className?: string;
  onClick?: () => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * 2D Cartoon Capybara strictly modeled after reference image 1 (image_c484df53.png):
 * Left-facing chubby loaf with bold dark-brown outlines, thick Y-nose,
 * chill horizontal bar eye, 3-line coral blush, dipped brown paws, and > < yuzu orange.
 */
export const Capybara2D: React.FC<CapybaraModelProps> = ({
  effectiveMood,
  closedEyes,
  chewPhase,
  outfit,
  showOrangeOnHead = false,
  hideDefaultOrange = false,
  wearingSleepMask = false,
  className = 'w-56 h-56',
  onClick,
  svgRef,
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `c2dBody-${uid}`;
  const bellyGradId = `c2dBelly-${uid}`;
  const OL = '#422618';

  const shouldShowOrange =
    !outfit?.headwear &&
    !wearingSleepMask &&
    (showOrangeOnHead || (!hideDefaultOrange && effectiveMood !== 'sleepy'));

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 260"
      className={`${className} ${
        onClick ? 'cursor-pointer active:scale-95 transition-transform duration-150' : ''
      }`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label="2D卡皮巴拉"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0.25" y1="0.05" x2="0.75" y2="0.98">
          <stop offset="0%" stopColor="#E6B281" />
          <stop offset="45%" stopColor="#D89B68" />
          <stop offset="100%" stopColor="#C48350" />
        </linearGradient>
        <radialGradient id={bellyGradId} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0%" stopColor="#EBBF94" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#D89B68" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="132" cy="236" rx="74" ry="10" fill="#D4B089" opacity="0.42" />

      {/* Bodywear Behind Body: Hero Cape or Angel Wings */}
      {outfit?.body === 'cape' && (
        <g>
          <path
            d="M174 130 C216 142, 238 184, 228 220 C196 232, 130 230, 88 222 L94 162 Z"
            fill="#FF7B7B"
            stroke={OL}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M172 142 C204 152, 220 184, 212 212 C186 220, 140 218, 110 210 Z"
            fill="#FF9898"
          />
        </g>
      )}
      {outfit?.body === 'wings' && (
        <g>
          <path
            d="M192 132 C230 100, 248 134, 226 162 C238 178, 216 202, 184 184 Z"
            fill="#FFFDF7"
            stroke={OL}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M192 144 C214 132, 226 148, 214 164"
            fill="none"
            stroke="#BDE4FA"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M190 162 C208 158, 218 170, 206 180"
            fill="none"
            stroke="#BDE4FA"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Back Half of Duck Swim Ring (behind body so Capybara sits inside the ring) */}
      {outfit?.body === 'floatie' && (
        <g transform="rotate(-1.5 132 192)">
          <ellipse cx="132" cy="191" rx="104" ry="34" fill="#F2B738" stroke={OL} strokeWidth="5.5" />
          <path
            d="M 46 180 Q 132 158 218 180"
            fill="none"
            stroke="#FFF4BE"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )}

      <g className="animate-capy-breathe">
        {/* Iconic Chubby Left-Facing Loaf Body + Head */}
        <path
          d="M78 96
             C96 76, 162 74, 186 94
             C206 112, 210 174, 200 212
             C196 226, 180 228, 162 228
             L86 228
             C68 228, 60 216, 62 192
             C48 176, 46 146, 56 122
             C62 108, 70 101, 78 96 Z"
          fill={`url(#${bodyGradId})`}
          stroke={OL}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        {/* Soft highlight on forehead/crown */}
        <path
          d="M94 86 Q134 78 168 88"
          fill="none"
          stroke="#F2C89E"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.7"
        />

        <ellipse cx="144" cy="186" rx="46" ry="32" fill={`url(#${bellyGradId})`} />

        {/* Back-Right Small Rounded Ear */}
        <g transform="translate(178, 92) rotate(18)">
          <ellipse cx="0" cy="0" rx="13" ry="11" fill="#D59664" stroke={OL} strokeWidth="5.5" />
          <ellipse cx="-1" cy="1" rx="6.5" ry="5.5" fill="#C2746A" />
        </g>

        {/* Bodywear On Torso (tailored flush to x=52..205 loaf silhouette) */}
        {outfit?.body === 'overalls' && (
          <g>
            {/* Full-wrap shoulder straps curving up into the neck/collar line */}
            <path
              d="M84 152 C85 162, 86 170, 88 178"
              fill="none"
              stroke={OL}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M84 152 C85 162, 86 170, 88 178"
              fill="none"
              stroke="#5E9ED8"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M164 150 C163 160, 162 168, 160 176"
              fill="none"
              stroke={OL}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M164 150 C163 160, 162 168, 160 176"
              fill="none"
              stroke="#5E9ED8"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Snug denim bib & lower torso */}
            <path
              d="M54 170 Q128 184 204 168 C206 196, 200 226, 168 228 H84 C66 226, 59 212, 62 192 C54 184, 52 176, 54 170 Z"
              fill="#6AAEE8"
              stroke={OL}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Top bib accent flap */}
            <path
              d="M78 168 Q126 176 172 166 L170 182 Q126 190 80 182 Z"
              fill="#7BB9EE"
              stroke={OL}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="88" cy="176" r="4.2" fill="#FFD166" stroke={OL} strokeWidth="2" />
            <circle cx="160" cy="175" r="4.2" fill="#FFD166" stroke={OL} strokeWidth="2" />
            <rect x="106" y="187" width="38" height="22" rx="6" fill="#89C4F4" stroke={OL} strokeWidth="3.5" />
          </g>
        )}

        {outfit?.body === 'pajamas' && (
          <g>
            {/* Full-torso lavender pajamas hugging chest and hips */}
            <path
              d="M52 156 Q126 172 203 154 C207 184, 201 222, 174 228 H82 C64 224, 59 208, 62 192 C52 180, 49 166, 52 156 Z"
              fill="#D9CEFF"
              stroke={OL}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Soft scalloped pajama collar */}
            <path
              d="M54 156 Q126 172 201 154"
              fill="none"
              stroke="#B8A6F5"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* 3/4 left-shifted button placket */}
            <line x1="118" y1="166" x2="118" y2="226" stroke="#A38FE8" strokeWidth="3.5" />
            <circle cx="118" cy="182" r="3.8" fill="#FFE082" stroke={OL} strokeWidth="1.5" />
            <circle cx="118" cy="202" r="3.8" fill="#FFE082" stroke={OL} strokeWidth="1.5" />
            <circle cx="118" cy="218" r="3.8" fill="#FFE082" stroke={OL} strokeWidth="1.5" />
            {/* Cute pajama pocket star on hip */}
            <polygon points="174,180 177,187 184,188 179,193 180,200 174,196 168,200 169,193 164,188 171,187" fill="#FFE082" />
            <circle cx="80" cy="184" r="3.5" fill="#FFFDF7" opacity="0.85" />
          </g>
        )}

        {/* Cute Chubby Front Legs with Scalloped Brown Paw Tips (matching image_c484df53.png) */}
        <g>
          {/* Far Left Paw */}
          <path
            d="M84 192 L82 222 C82 232, 110 232, 110 222 L112 192"
            fill={outfit?.body === 'pajamas' ? '#D9CEFF' : '#D89B68'}
            stroke={OL}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {outfit?.body === 'pajamas' && (
            <path d="M82 210 Q96 214 110 210" fill="none" stroke="#B8A6F5" strokeWidth="4" strokeLinecap="round" />
          )}
          <path
            d="M82 214 Q89 208 96 214 Q103 208 110 214 L110 222 C110 232, 82 232, 82 222 Z"
            fill="#8D5A3C"
            stroke={OL}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Near Center-Right Paw */}
          <path
            d="M134 192 L132 224 C132 234, 162 234, 162 224 L164 192"
            fill={outfit?.body === 'pajamas' ? '#D9CEFF' : '#D89B68'}
            stroke={OL}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {outfit?.body === 'pajamas' && (
            <path d="M132 212 Q147 216 162 212" fill="none" stroke="#B8A6F5" strokeWidth="4" strokeLinecap="round" />
          )}
          <path
            d="M132 216 Q140 210 147 216 Q155 210 162 216 L162 224 C162 234, 132 234, 132 224 Z"
            fill="#8D5A3C"
            stroke={OL}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>

        {/* Tutu worn smoothly around full waist (y=174..210) so scalloped brown paw tips peek cleanly below */}
        {outfit?.body === 'tutu' && (
          <g>
            <path
              d="M54 176 Q128 192 204 176 L216 208 Q195 220 174 210 Q152 222 130 211 Q108 222 86 210 Q66 220 46 208 Z"
              fill="#FFB3C6"
              stroke={OL}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M84 184 Q80 198 74 209" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
            <path d="M128 187 Q128 200 128 211" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
            <path d="M174 184 Q178 198 184 209" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
            <path d="M56 176 Q128 192 202 176" fill="none" stroke="#FFE082" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {/* Front Half of Yellow Duck Swim Ring (wraps clearly OUTSIDE body around belly & flanks) */}
        {outfit?.body === 'floatie' && (
          <g transform="rotate(-1.5 132 192)">
            {/* Front inflated crescent tube */}
            <path
              d="M 28 191
                 C 28 182, 42 180, 58 182
                 C 64 198, 94 204, 132 204
                 C 170 204, 200 198, 206 182
                 C 222 180, 236 182, 236 191
                 C 236 218, 190 227, 132 227
                 C 74 227, 28 218, 28 191 Z"
              fill="#FFD95A"
            />
            {/* Inner waist rim line hugging the outside of Capybara's belly */}
            <path
              d="M 58 182 C 64 198, 94 204, 132 204 C 170 204, 200 198, 206 182"
              fill="none"
              stroke={OL}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Outer bottom rim contour connecting seamlessly to back ring flanks */}
            <path
              d="M 28 191 C 28 218, 74 227, 132 227 C 190 227, 236 218, 236 191"
              fill="none"
              stroke={OL}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Glossy inflated tube shine */}
            <path
              d="M 46 202 Q 132 224 218 202"
              fill="none"
              stroke="#FFF6CA"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.9"
            />
            {/* Little duck tail fin on right outer rim */}
            <path
              d="M 222 174 C 234 166, 240 172, 232 184 Z"
              fill="#FFD95A"
              stroke={OL}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Cute duck head perched on front-left outer tube */}
            <circle cx="44" cy="176" r="14.5" fill="#FFE26A" stroke={OL} strokeWidth="4.2" />
            <circle cx="39" cy="173" r="2.5" fill={OL} />
            <ellipse cx="27" cy="178" rx="8" ry="4.8" fill="#FF9233" stroke={OL} strokeWidth="2.8" />
          </g>
        )}

        {/* Cape front collar & gold clasp (wrapping full chest-to-back arc) */}
        {outfit?.body === 'cape' && (
          <g>
            <path d="M54 155 Q122 170 201 151" fill="none" stroke={OL} strokeWidth="9.5" strokeLinecap="round" />
            <path d="M54 155 Q122 170 201 151" fill="none" stroke="#FFD166" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="116" cy="166" r="7.5" fill="#FFD166" stroke={OL} strokeWidth="3.5" />
          </g>
        )}

        {/* Neckwear (all bands wrap smoothly edge-to-edge from x=52 to x=202) */}
        {outfit?.neck === 'bow' && (
          <g>
            <path d="M53 156 Q120 170 202 152" fill="none" stroke={OL} strokeWidth="7" strokeLinecap="round" />
            <path d="M53 156 Q120 170 202 152" fill="none" stroke="#FF9EBB" strokeWidth="3.8" strokeLinecap="round" />
            <g transform="translate(116, 166) rotate(-3)">
              <polygon points="-22,-11 0,0 -22,11" fill="#FF7EA5" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
              <polygon points="22,-11 0,0 22,11" fill="#FF7EA5" stroke={OL} strokeWidth="4" strokeLinejoin="round" />
              <circle cx="0" cy="0" r="6.5" fill="#FF5C8D" stroke={OL} strokeWidth="3.5" />
            </g>
          </g>
        )}
        {outfit?.neck === 'scarf' && (
          <g>
            <path
              d="M52 154 Q122 172 203 150 C205 160, 204 166, 200 168 Q122 184 53 168 C49 162, 50 158, 52 154 Z"
              fill="#FF6B6B"
              stroke={OL}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M126 172 L144 204 L124 208 L112 174 Z"
              fill="#FF6B6B"
              stroke={OL}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>
        )}
        {outfit?.neck === 'flowerLei' && (
          <g>
            <path d="M54 156 Q122 172 201 152" fill="none" stroke="#76CE74" strokeWidth="4" strokeLinecap="round" />
            {[
              { x: 64, y: 157, c: '#FF8FAB' },
              { x: 83, y: 163, c: '#FFD166' },
              { x: 103, y: 167, c: '#8CE08A' },
              { x: 123, y: 168, c: '#89CFF0' },
              { x: 144, y: 166, c: '#FF8FAB' },
              { x: 165, y: 162, c: '#FFD166' },
              { x: 186, y: 156, c: '#8CE08A' },
            ].map((fl, i) => (
              <g key={i} transform={`translate(${fl.x}, ${fl.y})`}>
                <circle cx="0" cy="-5.2" r="4.6" fill={fl.c} stroke={OL} strokeWidth="2" />
                <circle cx="5.2" cy="0" r="4.6" fill={fl.c} stroke={OL} strokeWidth="2" />
                <circle cx="0" cy="5.2" r="4.6" fill={fl.c} stroke={OL} strokeWidth="2" />
                <circle cx="-5.2" cy="0" r="4.6" fill={fl.c} stroke={OL} strokeWidth="2" />
                <circle cx="0" cy="0" r="2.8" fill="#FFFDF7" />
              </g>
            ))}
          </g>
        )}
        {outfit?.neck === 'bell' && (
          <g>
            <path d="M53 155 Q122 170 202 151" fill="none" stroke={OL} strokeWidth="11.5" strokeLinecap="round" />
            <path d="M53 155 Q122 170 202 151" fill="none" stroke="#FF6B8B" strokeWidth="7" strokeLinecap="round" />
            <circle cx="116" cy="172" r="10" fill="#FFD166" stroke={OL} strokeWidth="4" />
            <circle cx="116" cy="175" r="2.4" fill={OL} />
          </g>
        )}
        {outfit?.neck === 'bib' && (
          <g>
            <path d="M53 155 Q122 169 201 151" fill="none" stroke={OL} strokeWidth="9" strokeLinecap="round" />
            <path d="M53 155 Q122 169 201 151" fill="none" stroke="#F4D37E" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M84 160 Q116 170 148 160 C154 180, 138 196, 116 196 C94 196, 78 180, 84 160 Z"
              fill="#FFF4C2"
              stroke={OL}
              strokeWidth="4.2"
            />
            <polygon points="116,170 119,176 125,177 120.5,181 121.5,187 116,184 110.5,187 111.5,181 107,177 113,176" fill="#FF9E6D" />
          </g>
        )}
        {outfit?.neck === 'tie' && (
          <g>
            <path d="M53 155 Q122 169 201 151" fill="none" stroke={OL} strokeWidth="9" strokeLinecap="round" />
            <path d="M53 155 Q122 169 201 151" fill="none" stroke="#5AA7D4" strokeWidth="5" strokeLinecap="round" />
            <polygon points="108,160 124,160 120,170 112,170" fill="#4692C2" stroke={OL} strokeWidth="3.5" />
            <polygon points="112,170 120,170 127,195 116,204 105,195" fill="#6EC1F0" stroke={OL} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        )}

        {/* Signature Left-Facing Snout Contour + Thick Dark-Brown Y Nose (image_c484df53.png) */}
        <path
          d="M98 118 Q106 138 96 156"
          fill="none"
          stroke="#B57545"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M61 118 Q71 125 76 129 Q82 125 92 118 M76 129 L76 148"
          fill="none"
          stroke="#593321"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Animated Mouth below Y when eating/yawning/laughing/singing */}
        {effectiveMood === 'yawning' && (
          <ellipse cx="77" cy="153" rx="9" ry="10" fill="#F27D87" stroke={OL} strokeWidth="4" />
        )}
        {effectiveMood === 'eating' && (
          <ellipse
            cx="77"
            cy="152"
            rx={chewPhase ? 9 : 5.5}
            ry={chewPhase ? 7 : 3.5}
            fill="#F27D87"
            stroke={OL}
            strokeWidth="4"
          />
        )}
        {effectiveMood === 'laughing' && (
          <path
            d="M65 148 Q77 146 89 148 Q87 162 77 162 Q67 162 65 148 Z"
            fill="#FF7B89"
            stroke={OL}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}
        {effectiveMood === 'singing' && (
          <circle cx="77" cy="153" r="7" fill="#F27D87" stroke={OL} strokeWidth="4" />
        )}

        {/* Signature Coral-Pink Cheek Blush + 3 Diagonal /// Hatch Lines */}
        <ellipse cx="144" cy="142" rx="22" ry="12.5" fill="#FF8C82" opacity="0.68" />
        <line x1="133" y1="147" x2="138" y2="136" stroke="#EE5A55" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="142" y1="147" x2="147" y2="136" stroke="#EE5A55" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="151" y1="147" x2="156" y2="136" stroke="#EE5A55" strokeWidth="3.2" strokeLinecap="round" />

        {/* Iconic Chill Horizontal Pill Bar Eye (image_c484df53.png) */}
        {effectiveMood === 'happy' || effectiveMood === 'laughing' || effectiveMood === 'bathing' ? (
          <path
            d="M119 116 Q134 102 149 116"
            fill="none"
            stroke="#23140D"
            strokeWidth="5.8"
            strokeLinecap="round"
          />
        ) : closedEyes ? (
          <path
            d="M118 114 Q134 119 150 113"
            fill="none"
            stroke="#23140D"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        ) : (
          <rect
            x="118"
            y="108"
            width="32"
            height="11.5"
            rx="5.75"
            fill="#23140D"
            transform="rotate(8 134 113.75)"
          />
        )}

        {/* 2D Eyewear Options (3/4 left foreshortened fit, temple arm tucked behind ear at 174, 97) */}
        {outfit?.eyewear === 'sunglasses' && (
          <g>
            <line x1="154" y1="110" x2="174" y2="98" stroke={OL} strokeWidth="4.5" strokeLinecap="round" />
            <rect x="70" y="99" width="28" height="21" rx="8" fill="#2A2124" stroke="#FFD166" strokeWidth="3.5" />
            <rect x="112" y="100" width="42" height="24" rx="9" fill="#2A2124" stroke="#FFD166" strokeWidth="3.5" />
            <path d="M98 109 Q105 104 112 109" fill="none" stroke="#FFD166" strokeWidth="4" />
          </g>
        )}
        {outfit?.eyewear === 'roundGlasses' && (
          <g>
            <line x1="150" y1="110" x2="174" y2="98" stroke="#7A4E32" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="84" cy="110" rx="12.5" ry="14" fill="#E3F6FF" fillOpacity="0.3" stroke="#7A4E32" strokeWidth="4" />
            <circle cx="133" cy="112" r="16.5" fill="#E3F6FF" fillOpacity="0.3" stroke="#7A4E32" strokeWidth="4" />
            <path d="M96.5 110 Q106 105 116.5 110" fill="none" stroke="#7A4E32" strokeWidth="3.8" />
          </g>
        )}
        {outfit?.eyewear === 'heartGlasses' && (
          <g>
            <line x1="149" y1="108" x2="174" y2="98" stroke="#FFFDF7" strokeWidth="3.5" strokeLinecap="round" />
            <path
              d="M84 122 C73 114, 70 103, 76 100 C80 98, 82 101, 84 104 C86 101, 88 98, 92 100 C98 103, 95 114, 84 122 Z"
              fill="#FF7EA5"
              fillOpacity="0.82"
              stroke="#FFFDF7"
              strokeWidth="2.8"
            />
            <path
              d="M133 124 C117 115, 114 102, 122 99 C126 97, 130 100, 133 104 C136 100, 140 97, 144 99 C152 102, 149 115, 133 124 Z"
              fill="#FF7EA5"
              fillOpacity="0.82"
              stroke="#FFFDF7"
              strokeWidth="2.8"
            />
            <path d="M97 107 Q107 103 117 107" fill="none" stroke="#FFFDF7" strokeWidth="3.8" />
          </g>
        )}
        {outfit?.eyewear === 'starMask' && (
          <g>
            <line x1="148" y1="108" x2="174" y2="98" stroke="#E6A124" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="84,96 88,105 97,106 90,113 92,122 84,117 76,122 78,113 71,106 80,105" fill="#FFD166" stroke={OL} strokeWidth="2.8" />
            <polygon points="133,96 138,106 149,107 141,115 143,126 133,120 123,126 125,115 117,107 128,106" fill="#FFD166" stroke={OL} strokeWidth="2.8" />
            <path d="M96 109 Q106 105 118 109" fill="none" stroke="#E6A124" strokeWidth="3.5" />
          </g>
        )}
        {outfit?.eyewear === 'catEye' && (
          <g>
            <line x1="150" y1="110" x2="174" y2="98" stroke="#E05D84" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="72,102 77,90 85,98" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="150,103 145,90 135,99" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="84" cy="110" rx="12.5" ry="11" fill="#FFF0F5" fillOpacity="0.45" stroke="#E05D84" strokeWidth="3.8" />
            <ellipse cx="133" cy="112" rx="17" ry="12" fill="#FFF0F5" fillOpacity="0.45" stroke="#E05D84" strokeWidth="3.8" />
            <path d="M96.5 109 Q106 105 116 110" fill="none" stroke="#E05D84" strokeWidth="3.5" />
          </g>
        )}
        {outfit?.eyewear === 'goggles' && (
          <g>
            <line x1="155" y1="110" x2="175" y2="98" stroke="#5AA7D4" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="68" y="96" width="32" height="25" rx="10" fill="#9EE8F5" fillOpacity="0.55" stroke="#4BA3C7" strokeWidth="4" />
            <rect x="112" y="97" width="43" height="28" rx="11" fill="#9EE8F5" fillOpacity="0.55" stroke="#4BA3C7" strokeWidth="4" />
            <path d="M100 109 H112" stroke="#4BA3C7" strokeWidth="5" />
          </g>
        )}

        {/* Eye-Care Guardian Sleeping Eye Mask */}
        {wearingSleepMask && (
          <g>
            <line x1="156" y1="109" x2="176" y2="98" stroke="#8E74DB" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M66 106 C66 96, 94 96, 105 104 Q111 108 117 104 C128 96, 158 97, 158 108 C160 123, 146 128, 128 125 C120 123, 114 119, 109 119 C104 119, 98 123, 90 125 C74 127, 64 120, 66 106 Z"
              fill="#B9A6FA"
              stroke={OL}
              strokeWidth="4"
            />
            <path d="M123 111 Q134 117 145 111" fill="none" stroke="#4A357A" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M111 104 C107 105, 106 108, 107 111 C108 113, 111 114, 113 113 C111 113, 109 111, 109 108.5 C109 106.5, 110 105, 111 104 Z" fill="#FFE680" />
          </g>
        )}

        {/* Signature > < Frosted Orange on Head (image_c484df53.png) */}
        {shouldShowOrange && (
          <g transform="translate(126, 54)">
            {/* Green sprout leaves */}
            <path
              d="M2 -20 C-2 -34, 10 -40, 16 -30 C18 -24, 10 -19, 2 -20 Z"
              fill="#62CA7B"
              stroke={OL}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M4 -18 C12 -30, 26 -28, 25 -18 C24 -11, 12 -12, 4 -18 Z"
              fill="#7AD88E"
              stroke={OL}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            {/* Orange body */}
            <ellipse cx="0" cy="2" rx="24" ry="22" fill="#FFA629" stroke={OL} strokeWidth="5.5" />
            {/* White whipped foam/frosting cap */}
            <path
              d="M-19 -7 C-14 -19, 14 -19, 19 -7 C15 -3, 10 -8, 6 -4 C2 0, -2 -7, -7 -4 C-12 -1, -16 -5, -19 -7 Z"
              fill="#FFFDF7"
            />
            {/* > < cute eyes */}
            <path d="M-13 -2 L-6 3 L-13 8" fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 -2 L6 3 L13 8" fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {/* 6 Headwear Options (seated flush to curved crown at 128, 76 & ear flower at 168, 84) */}
        {outfit?.headwear === 'straw' && (
          <g transform="translate(128, 75) rotate(2)">
            <ellipse cx="0" cy="8" rx="56" ry="13" fill="#F4D37E" stroke={OL} strokeWidth="4.5" />
            <path d="M-28 6 C-26 -21, 26 -21, 28 6 Q0 11 -28 6 Z" fill="#F7DC94" stroke={OL} strokeWidth="4.5" />
            <path d="M-27 2 Q0 8 27 2" fill="none" stroke="#FF7B7B" strokeWidth="6" />
          </g>
        )}
        {outfit?.headwear === 'crown' && (
          <g transform="translate(128, 71)">
            <path
              d="M-26 10 L-30 -15 L-13 -2 L0 -21 L13 -2 L30 -15 L26 10 Q0 15 -26 10 Z"
              fill="#FFD166"
              stroke={OL}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <circle cx="-13" cy="0" r="3.4" fill="#FF6B8B" />
            <circle cx="0" cy="-6" r="3.8" fill="#63C5DA" />
            <circle cx="13" cy="0" r="3.4" fill="#FF6B8B" />
          </g>
        )}
        {outfit?.headwear === 'beret' && (
          <g transform="translate(131, 73)">
            <ellipse cx="0" cy="0" rx="38" ry="14.5" fill="#FF7B8A" stroke={OL} strokeWidth="4.5" transform="rotate(-4)" />
            <path d="M-2 -14 Q2 -24 8 -20" fill="none" stroke={OL} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}
        {outfit?.headwear === 'flower' && (
          <g transform="translate(166, 84)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-10.5"
                rx="6.8"
                ry="9.5"
                fill="#FFA6C9"
                stroke={OL}
                strokeWidth="2.5"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="5.8" fill="#FFD166" stroke={OL} strokeWidth="2.5" />
          </g>
        )}
        {outfit?.headwear === 'party' && (
          <g transform="translate(128, 73)">
            <path d="M-24 10 L0 -34 L24 10 Q0 16 -24 10 Z" fill="#89CFF0" stroke={OL} strokeWidth="4.5" strokeLinejoin="round" />
            <circle cx="-6" cy="-4" r="3.2" fill="#FFD166" />
            <circle cx="6" cy="-12" r="3.2" fill="#FF8FAB" />
            <circle cx="0" cy="-35" r="7" fill="#FFD166" stroke={OL} strokeWidth="3.5" />
          </g>
        )}
        {outfit?.headwear === 'ribbon' && (
          <g transform="translate(128, 76)">
            <path d="M-46 14 Q0 -6 46 14" fill="none" stroke={OL} strokeWidth="9" strokeLinecap="round" />
            <path d="M-46 14 Q0 -6 46 14" fill="none" stroke="#FF8FAB" strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx="-21" cy="-14" rx="8" ry="20" fill="#FFF7F8" stroke={OL} strokeWidth="4" transform="rotate(-12 -21 -14)" />
            <ellipse cx="-21" cy="-14" rx="4" ry="12" fill="#FFB8C9" transform="rotate(-12 -21 -14)" />
            <ellipse cx="21" cy="-14" rx="8" ry="20" fill="#FFF7F8" stroke={OL} strokeWidth="4" transform="rotate(12 21 -14)" />
            <ellipse cx="21" cy="-14" rx="4" ry="12" fill="#FFB8C9" transform="rotate(12 21 -14)" />
          </g>
        )}
      </g>
    </svg>
  );
};
