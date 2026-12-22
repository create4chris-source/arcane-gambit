import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Download,
  Flame,
  Radar,
  Share2,
  Shield,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import {
  computeWizardDna,
  type DnaAxisId,
  type DnaTargetAction,
  type WizardArchetypeId,
} from '../chess/dna';
import { ARCHMAGE_PROFILE_BORDER_ID, CAMPAIGN_COMPLETION_BADGE_ID } from '../chess/tower';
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

function ArchetypeGlyph({ id, color }: { id: WizardArchetypeId; color: string }) {
  const cls = 'w-5 h-5 shrink-0';
  switch (id) {
    case 'chaos_tactician':
      return <Sparkles className={cls} style={{ color }} />;
    case 'grandmaster_architect':
      return <Crown className={cls} style={{ color }} />;
    case 'endgame_reaper':
      return <Target className={cls} style={{ color }} />;
    case 'iron_fortress':
      return <Shield className={cls} style={{ color }} />;
    case 'gambit_trickster':
      return <Flame className={cls} style={{ color }} />;
    default:
      return <Radar className={cls} style={{ color }} />;
  }
}

interface RadarChartProps {
  axes: { id: DnaAxisId; shortLabel: string; score: number }[];
  strongestAxis: DnaAxisId;
  weakestAxis: DnaAxisId;
  hasData: boolean;
}

const TacticalRadarSvg: React.FC<RadarChartProps> = ({
  axes,
  strongestAxis,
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
      aria-label={`5-Axis Tactical Radar Chart: ${axes.map((a) => `${a.shortLabel} ${a.score}`).join(', ')}`}
      data-testid="wizard-dna-radar-svg"
      className="w-full max-w-[350px] mx-auto block select-none overflow-visible"
    >
      <defs>
        <radialGradient id="wizard-dna-fill" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#E8C967" stopOpacity={hasData ? 0.36 : 0.14} />
          <stop offset="100%" stopColor="#1BADA6" stopOpacity={hasData ? 0.16 : 0.05} />
        </radialGradient>
      </defs>

      {/* Concentric pentagon grid rings */}
      {ringPolygons.map((pts, idx) => (
        <polygon
          key={idx}
          points={pts}
          fill="none"
          stroke={idx === 4 ? 'rgba(212, 175, 55, 0.30)' : 'rgba(255, 255, 255, 0.09)'}
          strokeWidth={idx === 4 ? 1.25 : 0.9}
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
            stroke="rgba(255, 255, 255, 0.09)"
            strokeWidth={0.9}
          />
        );
      })}

      {/* Player DNA data polygon */}
      <polygon
        points={dataPolygonStr}
        fill="url(#wizard-dna-fill)"
        stroke={hasData ? '#E8C967' : 'rgba(212, 175, 55, 0.48)'}
        strokeWidth={hasData ? 2.2 : 1.5}
        strokeDasharray={hasData ? undefined : '4 4'}
        strokeLinejoin="round"
      />

      {/* Vertex nodes & crisp axis labels */}
      {axes.map((axis, i) => {
        const node = dataPoints[i];
        const isStrongest = hasData && axis.id === strongestAxis;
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
            <circle
              cx={node.x}
              cy={node.y}
              r={isStrongest ? 5.5 : 4.2}
              fill={isWeakest ? 'rgba(229, 143, 42, 0.28)' : 'rgba(232, 201, 103, 0.26)'}
            />
            <circle
              cx={node.x}
              cy={node.y}
              r={isStrongest ? 3.2 : 2.5}
              fill={isWeakest ? '#E58F2A' : '#F6D365'}
            />
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              fill="#D6DBE6"
              fontSize="13"
              fontWeight="600"
            >
              {axis.shortLabel}
            </text>
            <text
              x={lx}
              y={ly + 14}
              textAnchor={anchor}
              fill={isWeakest ? '#F0C15C' : '#E8C967'}
              fontSize="14"
              fontWeight="700"
              className="font-mono-chess tabular-nums"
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
  const hasCampaignBadge = profile.unlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID);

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
      className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B0D14] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
    >
      {shareState === 'shared' || shareState === 'downloaded' ? (
        <>
          <Check className="w-4 h-4 shrink-0" />
          <span>{shareState === 'shared' ? 'Shared' : 'Picture saved'}</span>
        </>
      ) : (
        <>
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
            <Share2 className="w-4 h-4 shrink-0" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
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
        <span className="font-mono-chess tabular-nums">
          {profile.displayName || 'You'} · {profile.elo} Elo · {profile.wins}W–{profile.draws}D–{profile.losses}L
          {hasArchmageBorder || hasCampaignBadge ? ' · Archmage' : ''}
        </span>
      }
      headerLeft={
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            hasArchmageBorder
              ? 'bg-gradient-to-br from-[#2C204C] via-[#1B1E32] to-[#3B2B0E] border border-[#F6D365]/65 shadow-[0_0_16px_rgba(246,211,101,0.25)]'
              : 'bg-[#1A1F2E] border border-white/10'
          }`}
        >
          <ArchetypeGlyph id={report.archetype.id} color={report.archetype.accentHex} />
        </div>
      }
      footer={footer}
      maxHeightClass="max-h-[88dvh]"
    >
      <div className="space-y-5">
        {/* Dynamic Playstyle Archetype Header */}
        <section className="text-center space-y-1">
          <p
            className="text-[13px] font-semibold"
            style={{ color: report.archetype.accentHex }}
          >
            {report.isProvisional ? 'Your style so far' : 'Your style'}
          </p>
          <h3
            data-testid="dna-archetype-title"
            className="font-display text-2xl font-bold text-[#F3EFE6] tracking-wide"
          >
            {report.archetype.title}
          </h3>
          <p className="text-xs text-[#A9B1C2] max-w-sm mx-auto leading-relaxed">
            {report.archetype.subtitle}
          </p>
          <p className="pt-1 font-mono-chess tabular-nums text-[12px] text-[#9AA3B5]">
            {report.hasData
              ? `${report.matchesAnalyzed} ${report.matchesAnalyzed === 1 ? 'match' : 'matches'} · ${report.playerMovesAnalyzed} moves · ${report.overallAccuracy}% accuracy`
              : 'Worked out on your phone from the games you play'}
          </p>
        </section>

        {/* Clean 5-Axis Tactical Radar Chart (SVG) */}
        <section className="py-1">
          <TacticalRadarSvg
            axes={report.axes}
            strongestAxis={report.strongestAxis}
            weakestAxis={report.weakestAxis}
            hasData={report.hasData}
          />
        </section>

        {/* #1 Weakness Diagnosis + 1-Tap Targeted Practice Jump */}
        <section className="pt-4 border-t border-white/8 space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <span className="font-semibold text-[#F0C15C]">
                {report.hasData ? 'Work on this first' : 'Start here'}
              </span>
              {report.hasData && (
                <span className="font-mono-chess tabular-nums text-[#A9B1C2]">
                  {report.prescription.weakestLabel} · {report.prescription.weakestScore}/100
                </span>
              )}
            </div>
            <p
              data-testid="dna-weakness-diagnosis"
              className="text-sm text-[#E2E6F0] leading-snug"
            >
              {report.prescription.diagnosis}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLaunchTarget(report.prescription.action);
            }}
            data-testid="dna-target-practice-btn"
            className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#1A2032] hover:bg-[#232B42] border border-[#D4AF37]/35 text-[#F3EFE6] text-sm font-medium flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {report.prescription.action.type === 'puzzle' ? (
                <Sparkles className="w-4 h-4 text-[#1BADA6] shrink-0" />
              ) : (
                <Swords className="w-4 h-4 text-[#D4AF37] shrink-0" />
              )}
              <span className="truncate">{report.prescription.ctaLabel}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#E8C967] shrink-0" />
          </button>
        </section>

        {/* 5-In detail Rows (hairline-divided, zero pill clutter) */}
        <section className="pt-4 border-t border-white/8">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[14px] font-semibold text-[#F3EFE6]">
              In detail
            </h4>
            <span className="font-mono-chess tabular-nums text-[12px] text-[#9AA3B5]">
              {report.brilliantCount} brilliant, {report.greatCount} great, {report.blunderCount} blunders
            </span>
          </div>

          <div className="divide-y divide-white/8">
            {report.axes.map((axis) => {
              const isStrongest = report.hasData && axis.id === report.strongestAxis;
              const isWeakest = report.hasData && axis.id === report.weakestAxis;
              const barColor = isWeakest
                ? '#E58F2A'
                : isStrongest
                  ? '#E8C967'
                  : '#5C8BB0';

              return (
                <div key={axis.id} className="py-2.5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#F3EFE6] truncate">
                      {axis.label}
                      {isStrongest && (
                        <span className="ml-2 text-[12px] font-semibold text-[#E8C967]">
                          Your best
                        </span>
                      )}
                      {isWeakest && (
                        <span className="ml-2 text-[12px] font-semibold text-[#F0C15C]">
                          Work on this
                        </span>
                      )}
                    </span>
                    <span className="font-mono-chess tabular-nums text-xs font-semibold text-[#F3EFE6] shrink-0">
                      {report.hasData ? axis.score : '—'}
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${report.hasData ? Math.max(4, axis.score) : 50}%`,
                        backgroundColor: report.hasData ? barColor : 'rgba(255,255,255,0.18)',
                      }}
                    />
                  </div>

                  <p className="text-[12px] text-[#9AA3B5]">{axis.detail}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </BottomSheet>
  );
};
