/*
 * Looping illustrations for the sign-in pages. They are SVG rather than GIF
 * files: a few kilobytes instead of a few megabytes, sharp at any size, drawn
 * in the theme colours so they work in dark mode, and they stop on their last
 * frame for anyone who asks for reduced motion. All of them are decorative.
 */
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

const INK = 'var(--ink)';
const INK_2 = 'var(--ink-2)';
const SURFACE = 'var(--surface)';
const RULE = 'var(--rule)';
const HIGHLIGHT = 'var(--highlight)';
const SUCCESS = 'var(--status-success)';

function Scene({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      aria-hidden="true"
      focusable="false"
      className={cn('scene h-auto w-full', className)}
    >
      {children}
    </svg>
  );
}

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/** Forgot password and email verification: an envelope flies to an inbox, then the code. */
export function MailScene({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      {/* Email field the message starts from */}
      <rect x="24" y="30" width="150" height="34" rx="6" fill={SURFACE} stroke="var(--field)" />
      <text x="36" y="52" className="font-mono" fontSize="11" fill={INK_2}>
        you@example.com
      </text>

      {/* Phone */}
      <rect
        x="232"
        y="30"
        width="128"
        height="230"
        rx="20"
        fill={SURFACE}
        stroke={INK}
        strokeWidth="2.5"
      />
      <line x1="280" x2="312" y1="44" y2="44" stroke={RULE} strokeWidth="4" strokeLinecap="round" />
      <text x="248" y="74" fontSize="14" fontWeight="600" fill={INK}>
        Inbox
      </text>
      <g className="sc-row-new">
        <rect x="244" y="84" width="104" height="36" rx="6" fill={HIGHLIGHT} fillOpacity="0.45" />
        <line
          x1="254"
          x2="330"
          y1="97"
          y2="97"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="254"
          x2="306"
          y1="109"
          y2="109"
          stroke={INK_2}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      {[140, 182, 224].map((y) => (
        <g key={y}>
          <line
            x1="254"
            x2="336"
            y1={y}
            y2={y}
            stroke={RULE}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="254"
            x2="300"
            y1={y + 12}
            y2={y + 12}
            stroke={RULE}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      <g className="sc-badge">
        <circle cx="356" cy="34" r="13" fill={HIGHLIGHT} stroke="var(--paper)" strokeWidth="3" />
        <text x="356" y="38.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1a2226">
          1
        </text>
      </g>

      {/* Flight path and envelope */}
      <path
        className="sc-trail"
        d="M 78 160 C 110 70, 190 40, 262 98"
        fill="none"
        stroke={INK_2}
        strokeWidth="2"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      <g className="sc-envelope">
        <rect
          x="40"
          y="148"
          width="76"
          height="52"
          rx="6"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2.5"
        />
        <polyline
          points="42,151 78,178 114,151"
          fill="none"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>

      {/* The code that arrives */}
      <g className="sc-card">
        <rect
          x="36"
          y="206"
          width="188"
          height="64"
          rx="10"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2.5"
        />
        <text x="52" y="226" className="font-mono" fontSize="10" fill={INK_2}>
          YOUR CODE
        </text>
      </g>
      {'482917'.split('').map((d, i) => (
        <text
          key={i}
          x={56 + i * 27}
          y="257"
          className="sc-digit font-mono"
          style={delay(i * 0.1)}
          fontSize="22"
          fontWeight="600"
          fill={INK}
        >
          {d}
        </text>
      ))}
    </Scene>
  );
}

/** Choosing a new password: the key turns, the lock opens, the new password fills in. */
export function UnlockScene({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      <path
        className="sc-shackle"
        d="M 92 140 V 108 a 38 38 0 0 1 76 0 V 140"
        fill="none"
        stroke={INK}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <rect x="66" y="132" width="128" height="104" rx="14" fill={INK} />
      <circle className="sc-keyhole" cx="130" cy="174" r="10" fill="var(--paper)" />
      <rect
        className="sc-keyhole"
        x="126"
        y="178"
        width="8"
        height="22"
        rx="3"
        fill="var(--paper)"
      />
      <g className="sc-key" style={{ transformOrigin: 'left center' }}>
        <line
          x1="132"
          x2="184"
          y1="174"
          y2="174"
          stroke={HIGHLIGHT}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="150"
          x2="150"
          y1="174"
          y2="184"
          stroke={HIGHLIGHT}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="198" cy="174" r="13" fill="none" stroke={HIGHLIGHT} strokeWidth="6" />
      </g>

      <text x="222" y="100" className="font-mono" fontSize="10" fill={INK_2}>
        NEW PASSWORD
      </text>
      <rect
        x="222"
        y="110"
        width="156"
        height="44"
        rx="8"
        fill={SURFACE}
        stroke={INK}
        strokeWidth="2"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <circle
          key={i}
          className="sc-dot"
          style={delay(i * 0.12)}
          cx={242 + i * 16}
          cy="132"
          r="5"
          fill={INK}
        />
      ))}
      <rect x="222" y="172" width="156" height="8" rx="4" fill={RULE} />
      <rect className="sc-strength" x="222" y="172" width="156" height="8" rx="4" fill={SUCCESS} />
      <text className="sc-strong" x="222" y="204" fontSize="13" fontWeight="600" fill={SUCCESS}>
        Strong
      </text>
    </Scene>
  );
}

/** Staff sign-in: password, then the emailed code, then the shield closes. */
export function StaffScene({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      {[
        { y: 76, n: '1' },
        { y: 150, n: '2' },
      ].map(({ y, n }) => (
        <g key={n}>
          <circle cx="32" cy={y} r="12" fill={SURFACE} stroke={INK} strokeWidth="2" />
          <text
            x="32"
            y={y + 4.5}
            textAnchor="middle"
            className="font-mono"
            fontSize="12"
            fill={INK}
          >
            {n}
          </text>
        </g>
      ))}

      <rect
        x="56"
        y="54"
        width="180"
        height="44"
        rx="8"
        fill={SURFACE}
        stroke={INK}
        strokeWidth="2"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <circle
          key={i}
          className="sc-pw-dot"
          style={delay(i * 0.15)}
          cx={76 + i * 18}
          cy="76"
          r="5"
          fill={INK}
        />
      ))}
      <path
        className="sc-step-done"
        d="M 246 76 l 6 6 l 12 -12"
        fill="none"
        stroke={SUCCESS}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {'302918'.split('').map((d, i) => (
        <g key={i}>
          <rect
            className="sc-box"
            style={delay(i * 0.15)}
            x={56 + i * 30}
            y="128"
            width="24"
            height="44"
            rx="5"
            fill={SURFACE}
            stroke={INK}
            strokeWidth="2"
          />
          <text
            className="sc-box-digit font-mono"
            style={delay(i * 0.15)}
            x={68 + i * 30}
            y="157"
            textAnchor="middle"
            fontSize="18"
            fontWeight="600"
            fill="#1a2226"
          >
            {d}
          </text>
        </g>
      ))}

      <path
        className="sc-link"
        d="M 240 150 H 280"
        stroke={INK_2}
        strokeWidth="2"
        strokeDasharray="120"
        fill="none"
      />
      <path
        d="M330 92 L378 110 V150 C378 186 356 206 330 218 C304 206 282 186 282 150 V110 Z"
        fill={SURFACE}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        className="sc-shield-fill"
        d="M330 92 L378 110 V150 C378 186 356 206 330 218 C304 206 282 186 282 150 V110 Z"
        fill={INK}
      />
      <path
        className="sc-tick"
        d="M309 153 L324 168 L352 138"
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Scene>
  );
}

const BOOKS: { x: number; w: number; h: number; c: string; ribbon?: boolean }[] = [
  { x: 46, w: 26, h: 120, c: 'var(--type-book)' },
  { x: 74, w: 34, h: 150, c: 'var(--type-exam)' },
  { x: 110, w: 22, h: 110, c: 'var(--type-course)' },
  { x: 134, w: 30, h: 140, c: 'var(--type-audio)', ribbon: true },
  { x: 166, w: 26, h: 124, c: 'var(--type-document)' },
  { x: 194, w: 36, h: 156, c: 'var(--type-book)' },
];

/** Sign in and sign up: books land on a shelf; your place is kept. */
export function ShelfScene({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      <g className="sc-float">
        <rect
          x="236"
          y="36"
          width="144"
          height="62"
          rx="10"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
        />
        <text x="250" y="60" fontSize="11" fill={INK_2}>
          Where you left off
        </text>
        <rect x="250" y="74" width="116" height="6" rx="3" fill={RULE} />
        <rect className="sc-read" x="250" y="74" width="116" height="6" rx="3" fill={INK} />
      </g>

      {BOOKS.map((b, i) => (
        <g key={i} className="sc-book" style={delay(0.15 + i * 0.09)}>
          {b.ribbon && (
            <path
              className="sc-ribbon"
              d={`M ${b.x + 18} ${236 - b.h - 14} h 8 v 22 l -4 -4 l -4 4 Z`}
              fill={HIGHLIGHT}
            />
          )}
          <rect x={b.x} y={236 - b.h} width={b.w} height={b.h} rx="2" fill={b.c} />
          <rect
            x={b.x + 4}
            y={236 - b.h + 14}
            width={b.w - 8}
            height="3"
            fill="var(--paper)"
            opacity="0.4"
          />
          <rect
            x={b.x + 4}
            y={236 - 24}
            width={b.w - 8}
            height="3"
            fill="var(--paper)"
            opacity="0.4"
          />
        </g>
      ))}
      <g className="sc-book" style={delay(0.7)}>
        <g className="sc-lean">
          <rect x="236" y="104" width="26" height="132" rx="2" fill="var(--type-course)" />
          <rect x="240" y="118" width="18" height="3" fill="var(--paper)" opacity="0.4" />
        </g>
      </g>
      <g className="sc-book" style={delay(0.8)}>
        <rect x="286" y="220" width="78" height="16" rx="2" fill="var(--type-exam)" />
        <rect x="292" y="204" width="66" height="16" rx="2" fill="var(--type-audio)" />
      </g>

      <rect x="26" y="236" width="348" height="10" rx="2" fill={INK} />
      <rect x="40" y="246" width="320" height="5" fill={RULE} />
    </Scene>
  );
}
