import React, { useMemo, useState } from 'react';
import { Check, Crown, Download, Flame, Puzzle, Radar, Share2, Shield, Swords, Target, Zap } from './icons';
import { Bar, GOLD_BUTTON, List, Row, Section } from './home/ui';
import {
  computeWizardDna,
  type DnaAxisId,
  type DnaTargetAction,
  type WizardArchetypeId,
} from '../chess/dna';
import { ARCHMAGE_PROFILE_BORDER_ID } from '../chess/tower';
import type { MatchSummary, PlayerProfile } from '../chess/types';
import { shareOrDownloadDnaCard } from '../services/dnaCardExport';
import { BottomSheet } from './BottomSheet';

interface WizardDnaDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  matchHistory: MatchSummary[];
  onLaunchTarget: (action: DnaTargetAction) => void;
}

const GLYPHS: Partial<Record<WizardArchetypeId, typeof Zap>> = {
  chaos_tactician: Zap,
  grandmaster_architect: Crown,
  endgame_reaper: Target,
  iron_fortress: Shield,
  gambit_trickster: Flame,
};

interface RadarChartProps {
  axes: { id: DnaAxisId; shortLabel: string; score: number }[];
  weakestAxis: DnaAxisId;
  hasData: boolean;
}

const TacticalRadarSvg: React.FC<RadarChartProps> = ({
  axes,
  weakestAxis,
  hasData,
}) => {
  const cx = 160;
  const cy = 142;
  const radius = 84;
  const count = axes.length;

  const angleFor = (idx: number) => -Math.PI / 2 + (idx * Math.PI * 2) / count;
  const pt = (idx: number, ratio: number) => {
    const a = angleFor(idx);
    return {
      x: cx + Math.cos(a) * radius * ratio,
      y: cy + Math.sin(a) * radius * ratio,
    };
  };

  const ringPolygons = [0.2, 0.4, 0.6, 0.8, 1].map((ratio) =>
    axes
      .map((_, i) => {
        const p = pt(i, ratio);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' '),
  );

  const dataPoints = axes.map((axis, i) => pt(i, Math.max(0.08, axis.score / 100)));
  const dataPolygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="-22 0 364 282"
      role="img"
      aria-label={`Your strengths: ${axes.map((a) => `${a.shortLabel} ${a.score}`).join(', ')}`}
      data-testid="wizard-dna-radar-svg"
      className="w-full max-w-[350px] mx-auto block select-none overflow-visible"
    >
      {/* Concentric pentagon grid rings */}
      {ringPolygons.map((pts, idx) => (
        <polygon
          key={idx}
          points={pts}
          fill="none"
          stroke={idx === 4 ? '#5A6377' : '#363C4E'}
         
        />
      ))}

      {/* Radial axis spokes */}
      {axes.map((axis, i) => {
        const outer = pt(i, 1);
        return (
          <line
            key={axis.id}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="#363C4E"
           
          />
        );
      })}

      {/* Player DNA data polygon */}
      <polygon
        points={dataPolygonStr}
        fill={hasData ? 'rgba(201, 190, 167, 0.32)' : 'rgba(201, 190, 167, 0.12)'}
        strokeWidth={2.5}
        stroke={hasData ? '#C9BEA7' : '#9AA3B5'}
       
        strokeDasharray={hasData ? undefined : '4 4'}
        strokeLinejoin="miter"
      />

      {/* Vertex nodes & crisp axis labels */}
      {axes.map((axis, i) => {
        const node = dataPoints[i];
        const isWeakest = hasData && axis.id === weakestAxis;

        // Position axis label comfortably around the pentagon
        const base = pt(i, 1.28);
        let lx = base.x;
        let ly = base.y;
        let anchor: 'middle' | 'start' | 'end' = 'middle';

        if (i === 0) {
          ly -= 5;
        } else if (i === 1) {
          lx += 4;
          ly -= 2;
          anchor = 'start';
        } else if (i === 4) {
          lx -= 4;
          ly -= 2;
          anchor = 'end';
        } else if (i === 2) {
          lx += 6;
          ly += 10;
          anchor = 'start';
        } else if (i === 3) {
          lx -= 6;
          ly += 10;
          anchor = 'end';
        }

        return (
          <g key={axis.id}>
            <rect x={node.x - 4.5} y={node.y - 4.5} width="9" height="9" fill={isWeakest ? '#E58F2A' : '#F4EFE6'} />
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              fill="#C8CFDC"
              fontSize="15"
              fontWeight="600"
            >
              {axis.shortLabel}
            </text>
            <text
              x={lx}
              y={ly + 18}
              textAnchor={anchor}
              fill="#F4EFE6"
              fontSize="17"
              fontWeight="700"
              className="tabular-nums"
            >
              {hasData ? axis.score : '—'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const WizardDnaDrawer: React.FC<WizardDnaDrawerProps> = ({
  open,
  onClose,
  profile,
  matchHistory,
  onLaunchTarget,
}) => {
  const [shareState, setShareState] = useState<'idle' | 'working' | 'shared' | 'downloaded'>('idle');

  const report = useMemo(
    () => computeWizardDna(profile, matchHistory),
    [profile, matchHistory],
  );

  const hasArchmageBorder = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;
  const Glyph = GLYPHS[report.archetype.id] ?? Radar;

  const handleShareCard = async () => {
    if (shareState === 'working') return;
    setShareState('working');
    try {
      const outcome = await shareOrDownloadDnaCard(report, profile);
      if (outcome === 'shared') {
        setShareState('shared');
      } else if (outcome === 'downloaded') {
        setShareState('downloaded');
      } else {
        setShareState('idle');
        return;
      }
      setTimeout(() => setShareState('idle'), 2400);
    } catch {
      setShareState('idle');
    }
  };

  const footer = (
    <button
      type="button"
      onClick={handleShareCard}
      disabled={shareState === 'working'}
      data-testid="share-dna-card-btn"
      className={`${GOLD_BUTTON} w-full min-h-[60px]`}
    >
      {shareState === 'shared' || shareState === 'downloaded' ? (
        <>
          <Check className="w-6 h-6 shrink-0" />
          <span>{shareState === 'shared' ? 'Shared' : 'Picture saved'}</span>
        </>
      ) : (
        <>
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
            <Share2 className="w-6 h-6 shrink-0" />
          ) : (
            <Download className="w-6 h-6 shrink-0" />
          )}
          <span>{shareState === 'working' ? 'Making the picture…' : 'Share as a picture'}</span>
        </>
      )}
    </button>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel="Strengths and weak spots"
      testId="wizard-dna-drawer"
      title="Your strengths"
      subtitle={
        <span className="tabular-nums">{`${profile.wins} won, ${profile.draws} drawn, ${profile.losses} lost`}</span>
      }
      headerLeft={
        <span className={`w-20 shrink-0 grid place-items-center ${hasArchmageBorder ? 'bg-gold text-void' : 'bg-sand text-void'}`} aria-hidden="true">
          <Glyph className="w-11 h-11" />
        </span>
      }
      footer={footer}
      maxHeightClass="max-h-[88dvh]"
    >
      <div className="space-y-8">
        <section>
          <p className="text-[16px] font-semibold text-soft">{report.isProvisional ? 'Your style so far' : 'Your style'}</p>
          <h3 data-testid="dna-archetype-title" className="mt-0.5 font-display text-[34px] font-bold leading-[1.05] text-ivory text-balance">
            {report.archetype.title}
          </h3>
          <p className="mt-2 text-[17px] leading-relaxed text-soft text-pretty">{report.archetype.subtitle}</p>
          <p className="mt-2 text-[15px] tabular-nums text-mute">
            {report.hasData
              ? `${report.matchesAnalyzed} ${report.matchesAnalyzed === 1 ? 'game' : 'games'} · ${report.playerMovesAnalyzed} moves · ${report.overallAccuracy}% accuracy`
              : 'Worked out on your phone from the games you play'}
          </p>
        </section>

        <TacticalRadarSvg axes={report.axes} weakestAxis={report.weakestAxis} hasData={report.hasData} />

        <Section
          title={report.hasData ? 'Work on this first' : 'Start here'}
          aside={report.hasData ? `${report.prescription.weakestScore}/100` : undefined}
        >
          <p data-testid="dna-weakness-diagnosis" className="-mt-1.5 mb-3.5 text-[17px] leading-relaxed text-soft">
            {report.prescription.diagnosis}
          </p>
          <List>
            <Row
              onClick={() => {
                onClose();
                onLaunchTarget(report.prescription.action);
              }}
              testId="dna-target-practice-btn"
              lead={report.prescription.action.type === 'puzzle' ? <Puzzle className="w-9 h-9" /> : <Swords className="w-9 h-9" />}
              title={report.prescription.ctaLabel}
            />
          </List>
        </Section>

        <Section title="In detail" note={`${report.brilliantCount} brilliant, ${report.greatCount} great, ${report.blunderCount} blunders`}>
          <ul className="space-y-5">
            {report.axes.map((axis) => {
              const isStrongest = report.hasData && axis.id === report.strongestAxis;
              const isWeakest = report.hasData && axis.id === report.weakestAxis;
              return (
                <li key={axis.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="text-[17px] font-semibold text-ivory">
                      {axis.label}
                      {isStrongest && <span className="ml-2 text-[15px] text-win">Your best</span>}
                      {isWeakest && <span className="ml-2 text-[15px] text-[#F0A860]">Work on this</span>}
                    </span>
                    <span className="shrink-0 text-[20px] font-bold leading-none tabular-nums text-ivory">{report.hasData ? axis.score : '–'}</span>
                  </div>
                  <Bar value={report.hasData ? axis.score : 0} of={100} label={axis.label} />
                  <p className="mt-1.5 text-[15px] leading-snug text-mute">{axis.detail}</p>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </BottomSheet>
  );
};
