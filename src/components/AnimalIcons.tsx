import React from 'react';
import { AnimalId, FoodId, NatureSymbolId } from '../types';

export const FoodIcon: React.FC<{ id: FoodId; className?: string }> = ({ id, className = 'w-16 h-16' }) => {
  switch (id) {
    case 'watermelon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="西瓜">
          <path d="M12 42 C12 76, 88 76, 88 42 Z" fill="#5CB874" />
          <path d="M17 42 C17 70, 83 70, 83 42 Z" fill="#E9F7CA" />
          <path d="M22 42 C22 65, 78 65, 78 42 Z" fill="#FF7B7B" />
          <ellipse cx="38" cy="51" rx="2.3" ry="3.4" fill="#4A2E20" transform="rotate(-15 38 51)" />
          <ellipse cx="50" cy="54" rx="2.3" ry="3.4" fill="#4A2E20" />
          <ellipse cx="62" cy="51" rx="2.3" ry="3.4" fill="#4A2E20" transform="rotate(15 62 51)" />
          <ellipse cx="44" cy="46" rx="2" ry="3" fill="#4A2E20" />
          <ellipse cx="56" cy="46" rx="2" ry="3" fill="#4A2E20" />
        </svg>
      );
    case 'grass':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="青草">
          <path d="M48 82 C46 58, 30 35, 18 28 C34 38, 42 58, 44 82 Z" fill="#6BCB77" />
          <path d="M50 82 C50 52, 50 26, 52 16 C55 32, 54 56, 54 82 Z" fill="#57B864" />
          <path d="M54 82 C58 58, 72 36, 84 30 C70 42, 60 60, 58 82 Z" fill="#7ED988" />
          <path d="M36 82 C34 64, 22 48, 14 44 C26 52, 32 68, 34 82 Z" fill="#8BE395" />
          <path d="M62 82 C66 64, 78 52, 86 48 C76 58, 68 68, 66 82 Z" fill="#6BCB77" />
          <rect x="32" y="75" width="36" height="8" rx="4" fill="#F6C270" />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="橘子">
          <circle cx="50" cy="56" r="30" fill="#FFA64D" />
          <circle cx="42" cy="46" r="8" fill="#FFC37A" opacity="0.55" />
          <path d="M50 28 C52 20, 62 16, 70 20 C65 28, 56 30, 50 28 Z" fill="#68B96B" />
          <path d="M50 28 L49 20" stroke="#7D563B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="58" cy="52" r="1.8" fill="#E67E22" opacity="0.6" />
          <circle cx="62" cy="60" r="1.8" fill="#E67E22" opacity="0.6" />
          <circle cx="52" cy="64" r="1.8" fill="#E67E22" opacity="0.6" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="紅蘿蔔">
          <path d="M50 30 C44 16, 36 14, 34 22 C40 24, 46 28, 48 32 Z" fill="#68B96B" />
          <path d="M50 30 C50 14, 52 10, 55 15 C54 22, 52 27, 50 32 Z" fill="#52A856" />
          <path d="M52 32 C58 18, 66 16, 67 24 C60 25, 56 28, 52 32 Z" fill="#7ED07F" />
          <path d="M35 34 C35 28, 65 28, 65 34 L53 84 C52 89, 48 89, 47 84 Z" fill="#FF8C42" />
          <path d="M40 44 H50" stroke="#E06D22" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 58 H58" stroke="#E06D22" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 70 H52" stroke="#E06D22" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="草莓">
          <path d="M24 38 C24 24, 76 24, 76 38 C76 62, 58 84, 50 84 C42 84, 24 62, 24 38 Z" fill="#FF6B7D" />
          <path d="M32 30 Q40 20 50 28 Q60 20 68 30 Q58 36 50 31 Q42 36 32 30 Z" fill="#68B96B" />
          <path d="M50 26 L50 18" stroke="#52A856" strokeWidth="4" strokeLinecap="round" />
          <circle cx="38" cy="46" r="2" fill="#FFE8A3" />
          <circle cx="50" cy="44" r="2" fill="#FFE8A3" />
          <circle cx="62" cy="46" r="2" fill="#FFE8A3" />
          <circle cx="43" cy="58" r="2" fill="#FFE8A3" />
          <circle cx="57" cy="58" r="2" fill="#FFE8A3" />
          <circle cx="50" cy="70" r="2" fill="#FFE8A3" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="蘋果">
          <path d="M50 29 C34 25, 20 36, 22 56 C24 76, 38 84, 50 80 C62 84, 76 76, 78 56 C80 36, 66 25, 50 29 Z" fill="#FF6363" />
          <ellipse cx="36" cy="44" rx="5" ry="9" fill="#FF9494" opacity="0.55" transform="rotate(-20 36 44)" />
          <path d="M50 30 Q49 20 54 15" fill="none" stroke="#7D563B" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M52 24 C59 16, 69 17, 72 24 C65 28, 56 27, 52 24 Z" fill="#68B96B" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="香蕉">
          <path d="M22 66 C34 84, 74 78, 82 32 C83 25, 76 22, 73 28 C66 56, 40 66, 26 58 C21 55, 18 61, 22 66 Z" fill="#FFE066" stroke="#EBC034" strokeWidth="2.5" />
          <path d="M74 26 L78 19" stroke="#8C6239" strokeWidth="5" strokeLinecap="round" />
          <circle cx="23" cy="61" r="3" fill="#8C6239" />
          <path d="M40 68 Q62 66 74 42" fill="none" stroke="#FFF4B8" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="玉米">
          <ellipse cx="50" cy="46" rx="18" ry="30" fill="#FFD147" />
          <path d="M36 36 H64 M34 48 H66 M36 60 H64" stroke="#EBB11D" strokeWidth="2.5" />
          <path d="M44 20 V70 M56 20 V70" stroke="#EBB11D" strokeWidth="2.5" />
          <path d="M26 48 C24 72, 38 84, 50 84 C36 74, 34 58, 34 48 Z" fill="#68B96B" />
          <path d="M74 48 C76 72, 62 84, 50 84 C64 74, 66 58, 66 48 Z" fill="#7ED07F" />
        </svg>
      );
    case 'lettuce':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="高麗菜">
          <circle cx="50" cy="54" r="30" fill="#8CE08A" />
          <path d="M24 48 C26 30, 46 24, 60 32 C42 36, 36 52, 36 68 C26 64, 22 56, 24 48 Z" fill="#68C466" />
          <path d="M76 50 C74 34, 58 28, 46 34 C60 40, 66 56, 62 72 C72 68, 78 60, 76 50 Z" fill="#A4EDA2" />
          <path d="M36 74 Q50 56 64 74" fill="none" stroke="#EAFBE7" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'pumpkin':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="南瓜">
          <path d="M48 32 Q50 18 57 17" fill="none" stroke="#68B96B" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="32" cy="56" rx="16" ry="24" fill="#F28530" />
          <ellipse cx="68" cy="56" rx="16" ry="24" fill="#F28530" />
          <ellipse cx="50" cy="56" rx="18" ry="26" fill="#FFA047" />
          <ellipse cx="44" cy="48" rx="5" ry="11" fill="#FFC178" opacity="0.45" />
        </svg>
      );
    case 'blueberry':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="藍莓">
          <circle cx="38" cy="58" r="20" fill="#5E7CE2" />
          <circle cx="64" cy="56" r="19" fill="#6E8CF0" />
          <circle cx="50" cy="40" r="19" fill="#7D9BFA" />
          <polygon points="44,24 50,28 56,24 53,20 47,20" fill="#4660B8" />
          <circle cx="44" cy="36" r="4" fill="#B5C9FF" opacity="0.6" />
          <circle cx="32" cy="53" r="4" fill="#B5C9FF" opacity="0.5" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="小番茄">
          <circle cx="50" cy="56" r="28" fill="#FF5D5D" />
          <ellipse cx="39" cy="46" rx="6" ry="9" fill="#FFA0A0" opacity="0.55" transform="rotate(-25 39 46)" />
          <path d="M50 28 L42 20 M50 28 L58 20 M50 28 L50 17 M50 28 L38 29 M50 28 L62 29" stroke="#5CB860" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
  }
};

export const NatureIcon: React.FC<{ id: NatureSymbolId; className?: string }> = ({ id, className = 'w-16 h-16' }) => {
  switch (id) {
    case 'sun':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="太陽">
          <circle cx="50" cy="50" r="22" fill="#FFD147" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="14"
              x2="50"
              y2="22"
              stroke="#FFB703"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="月亮">
          <path d="M62 18 C40 20, 26 38, 30 60 C34 78, 52 86, 70 78 C54 78, 44 65, 44 48 C44 34, 52 24, 62 18 Z" fill="#FFD166" />
          <circle cx="68" cy="34" r="4" fill="#FFE8A3" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="星星">
          <polygon
            points="50,14 60,36 84,39 66,56 71,80 50,68 29,80 34,56 16,39 40,36"
            fill="#FFD166"
            stroke="#F4A261"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sakura':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="小花">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="50"
              cy="28"
              rx="13"
              ry="18"
              fill="#FFA8C2"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="11" fill="#FFE066" />
        </svg>
      );
    case 'shell':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="貝殼">
          <path d="M18 60 C18 30, 82 30, 82 60 L66 78 H34 Z" fill="#FFB899" stroke="#E68A67" strokeWidth="3" strokeLinejoin="round" />
          <path d="M50 36 V76 M34 40 L42 76 M66 40 L58 76" stroke="#E68A67" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'mushroom':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="蘑菇">
          <rect x="38" y="52" width="24" height="28" rx="10" fill="#FFF3DF" stroke="#E6C9A8" strokeWidth="2.5" />
          <path d="M18 54 C18 24, 82 24, 82 54 Z" fill="#FF7B7B" />
          <circle cx="38" cy="39" r="6" fill="#FFFDF7" />
          <circle cx="60" cy="36" r="5" fill="#FFFDF7" />
          <circle cx="52" cy="48" r="4" fill="#FFFDF7" />
        </svg>
      );
  }
};

export const AnimalIcon: React.FC<{ id: AnimalId; className?: string }> = ({ id, className = 'w-16 h-16' }) => {
  switch (id) {
    case 'bird':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="小鳥">
          <ellipse cx="52" cy="56" rx="28" ry="24" fill="#89CFF0" />
          <ellipse cx="50" cy="63" rx="18" ry="13" fill="#E6F6FF" />
          <path d="M24 54 C14 48, 12 62, 26 62 Z" fill="#63B4E0" />
          <path d="M62 52 C74 44, 78 62, 62 64 Z" fill="#63B4E0" />
          <circle cx="42" cy="48" r="4" fill="#3B2A22" />
          <circle cx="43.5" cy="46.5" r="1.4" fill="#FFF" />
          <polygon points="24,52 33,48 33,56" fill="#FFB347" />
          <circle cx="46" cy="55" r="4" fill="#FFA6B8" opacity="0.6" />
          <path d="M50 32 C48 22, 55 20, 56 28 C58 22, 64 24, 60 32" fill="#89CFF0" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="烏龜">
          <ellipse cx="30" cy="72" rx="8" ry="6" fill="#88C999" />
          <ellipse cx="66" cy="72" rx="8" ry="6" fill="#88C999" />
          <circle cx="76" cy="54" r="14" fill="#95D5A6" />
          <circle cx="80" cy="51" r="3.2" fill="#3B2A22" />
          <circle cx="81" cy="50" r="1.1" fill="#FFF" />
          <circle cx="76" cy="58" r="3.5" fill="#FFA6B8" opacity="0.5" />
          <path d="M20 62 C20 34, 68 34, 68 62 Z" fill="#5FA872" />
          <path d="M16 62 H72 C72 68, 16 68, 16 62 Z" fill="#F2D08B" />
          <circle cx="44" cy="48" r="8" fill="#4B8E5D" opacity="0.5" />
          <circle cx="30" cy="54" r="5" fill="#4B8E5D" opacity="0.5" />
          <circle cx="58" cy="54" r="5" fill="#4B8E5D" opacity="0.5" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="兔子">
          <ellipse cx="38" cy="28" rx="9" ry="22" fill="#FFF7F8" stroke="#F0D8DC" strokeWidth="2" />
          <ellipse cx="38" cy="28" rx="4.5" ry="14" fill="#FFB8C9" />
          <ellipse cx="62" cy="28" rx="9" ry="22" fill="#FFF7F8" stroke="#F0D8DC" strokeWidth="2" />
          <ellipse cx="62" cy="28" rx="4.5" ry="14" fill="#FFB8C9" />
          <ellipse cx="50" cy="64" rx="28" ry="24" fill="#FFF7F8" stroke="#F0D8DC" strokeWidth="2" />
          <circle cx="39" cy="60" r="3.8" fill="#3B2A22" />
          <circle cx="61" cy="60" r="3.8" fill="#3B2A22" />
          <circle cx="40.2" cy="58.6" r="1.3" fill="#FFF" />
          <circle cx="62.2" cy="58.6" r="1.3" fill="#FFF" />
          <ellipse cx="50" cy="66" rx="4" ry="2.8" fill="#FF8FA3" />
          <path d="M46 71 Q50 75 54 71" fill="none" stroke="#8C6B6B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="33" cy="68" r="4.5" fill="#FFB8C9" opacity="0.65" />
          <circle cx="67" cy="68" r="4.5" fill="#FFB8C9" opacity="0.65" />
        </svg>
      );
    case 'monkey':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="小猴">
          <circle cx="22" cy="50" r="12" fill="#B67B52" />
          <circle cx="22" cy="50" r="7" fill="#F4C9A4" />
          <circle cx="78" cy="50" r="12" fill="#B67B52" />
          <circle cx="78" cy="50" r="7" fill="#F4C9A4" />
          <circle cx="50" cy="54" r="28" fill="#B67B52" />
          <ellipse cx="50" cy="62" rx="22" ry="17" fill="#F4C9A4" />
          <circle cx="41" cy="48" r="9" fill="#F4C9A4" />
          <circle cx="59" cy="48" r="9" fill="#F4C9A4" />
          <circle cx="41" cy="49" r="3.6" fill="#3B2A22" />
          <circle cx="59" cy="49" r="3.6" fill="#3B2A22" />
          <circle cx="42.2" cy="47.8" r="1.2" fill="#FFF" />
          <circle cx="60.2" cy="47.8" r="1.2" fill="#FFF" />
          <path d="M43 65 Q50 72 57 65" fill="none" stroke="#6E4427" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="33" cy="61" r="4" fill="#FFA299" opacity="0.55" />
          <circle cx="67" cy="61" r="4" fill="#FFA299" opacity="0.55" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="鴨子">
          <ellipse cx="50" cy="60" rx="29" ry="25" fill="#FFE066" />
          <circle cx="50" cy="42" r="22" fill="#FFE066" />
          <circle cx="41" cy="39" r="3.6" fill="#3B2A22" />
          <circle cx="59" cy="39" r="3.6" fill="#3B2A22" />
          <circle cx="42.2" cy="37.8" r="1.2" fill="#FFF" />
          <circle cx="60.2" cy="37.8" r="1.2" fill="#FFF" />
          <ellipse cx="50" cy="49" rx="10" ry="6" fill="#FF9A3D" />
          <circle cx="34" cy="46" r="4" fill="#FFA69E" opacity="0.55" />
          <circle cx="66" cy="46" r="4" fill="#FFA69E" opacity="0.55" />
          <path d="M46 20 Q50 12 54 20" fill="none" stroke="#FFE066" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'frog':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="青蛙">
          <circle cx="32" cy="36" r="12" fill="#82D47E" />
          <circle cx="68" cy="36" r="12" fill="#82D47E" />
          <ellipse cx="50" cy="60" rx="32" ry="25" fill="#82D47E" />
          <ellipse cx="50" cy="68" rx="22" ry="14" fill="#DDF7CC" />
          <circle cx="32" cy="36" r="6" fill="#FFF" />
          <circle cx="68" cy="36" r="6" fill="#FFF" />
          <circle cx="33" cy="36" r="3.2" fill="#3B2A22" />
          <circle cx="69" cy="36" r="3.2" fill="#3B2A22" />
          <path d="M36 56 Q50 66 64 56" fill="none" stroke="#457B44" strokeWidth="3" strokeLinecap="round" />
          <circle cx="28" cy="56" r="5" fill="#FFA6B8" opacity="0.6" />
          <circle cx="72" cy="56" r="5" fill="#FFA6B8" opacity="0.6" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="小貓">
          <polygon points="24,46 22,18 44,34" fill="#FFB87A" />
          <polygon points="76,46 78,18 56,34" fill="#FFB87A" />
          <polygon points="27,41 26,24 39,34" fill="#FFD4E0" />
          <polygon points="73,41 74,24 61,34" fill="#FFD4E0" />
          <ellipse cx="50" cy="56" rx="30" ry="26" fill="#FFB87A" />
          <ellipse cx="50" cy="63" rx="18" ry="14" fill="#FFF2E2" />
          <circle cx="39" cy="51" r="3.8" fill="#3B2A22" />
          <circle cx="61" cy="51" r="3.8" fill="#3B2A22" />
          <circle cx="40.2" cy="49.8" r="1.3" fill="#FFF" />
          <circle cx="62.2" cy="49.8" r="1.3" fill="#FFF" />
          <polygon points="47,57 53,57 50,61" fill="#FF7B9C" />
          <path d="M44 64 Q50 69 56 64" fill="none" stroke="#6E4427" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 55 L30 57 M18 62 L30 61 M82 55 L70 57 M82 62 L70 61" stroke="#8C5A3C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'capybara':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="卡皮巴拉">
          <ellipse cx="26" cy="41" rx="6" ry="7" fill="#8C5635" transform="rotate(-24 26 41)" />
          <ellipse cx="74" cy="41" rx="6" ry="7" fill="#8C5635" transform="rotate(24 74 41)" />
          <path
            d="M27 40 C38 34, 62 34, 73 40 C84 46, 86 62, 81 74 C76 84, 64 87, 50 87 C36 87, 24 84, 19 74 C14 62, 16 46, 27 40 Z"
            fill="#CE8E5B"
            stroke="#9D623C"
            strokeWidth="2"
          />
          <path
            d="M34 60 C38 55, 62 55, 66 60 C70 66, 68 79, 60 83 C54 86, 46 86, 40 83 C32 79, 30 66, 34 60 Z"
            fill="#A66A43"
          />
          <ellipse cx="32" cy="52" rx="4.2" ry="2.8" fill="#3B2316" />
          <circle cx="33.2" cy="51.2" r="1" fill="#FFF" />
          <path d="M27 49.5 Q32 48.5 37 50" fill="none" stroke="#3B2316" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="68" cy="52" rx="4.2" ry="2.8" fill="#3B2316" />
          <circle cx="69.2" cy="51.2" r="1" fill="#FFF" />
          <path d="M63 50 Q68 48.5 73 49.5" fill="none" stroke="#3B2316" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="42" cy="67" rx="3" ry="1.8" fill="#462A1B" transform="rotate(-22 42 67)" />
          <ellipse cx="58" cy="67" rx="3" ry="1.8" fill="#462A1B" transform="rotate(22 58 67)" />
          <path d="M50 70 V75 M44 75 Q47 78 50 75 Q53 78 56 75" fill="none" stroke="#462A1B" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="26" cy="65" rx="4.5" ry="3" fill="#FF9696" opacity="0.55" />
          <ellipse cx="74" cy="65" rx="4.5" ry="3" fill="#FF9696" opacity="0.55" />
          <circle cx="50" cy="28" r="8" fill="#FFA64D" stroke="#E07D20" strokeWidth="1.5" />
          <path d="M50 20 C52 17, 57 16, 59 18 C56 21, 52 21, 50 20 Z" fill="#68B96B" />
        </svg>
      );
  }
};
