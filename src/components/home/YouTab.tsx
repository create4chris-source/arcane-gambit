import React, { useState } from 'react';
import { Award, Check, Copy, History, Lock, Radar } from 'lucide-react';
import { getLanguage, LANGUAGES, say, switchLanguage, type LanguageId } from '../../i18n/language';
import { BOT_TIERS } from '../../chess/bots';
import { getAchievements, getGameStats } from '../../chess/progress';
import { getOwnAccuracy, getOwnResult, getResultTitle } from '../../chess/review';
import { getRivalAverageAccuracy } from '../../chess/rivalry';
import { ARCHMAGE_PROFILE_BORDER_ID } from '../../chess/tower';
import type { MatchSummary } from '../../chess/types';
import { BackupPanel } from '../BackupPanel';
import { ImportGamePanel } from '../ImportGamePanel';
import { PWAInstallBanner } from '../PWAInstallBanner';
import { canVibrate } from '../../services/haptics';
import { SyncPanel } from '../SyncPanel';
import { UpdateCheckButton } from '../UpdateCheckButton';
import { HelpSwitches } from './HelpSwitches';
import { LookPanel } from './LookPanel';
import type { HomeProps } from './types';
import { FIELD_CLASS, Bar, Empty, List, NameField, Page, Row, Section, Switch } from './ui';

const gameCount = (n: number) => `${n} ${n === 1 ? 'game' : 'games'}`;

/** The rating over the last thirty games. */
const RatingLine: React.FC<{ points: number[] }> = ({ points }) => {
  if (points.length < 3) return null;
  const low = Math.min(...points);
  const high = Math.max(...points);
  const span = Math.max(40, high - low);
  const x = (i: number) => (i / (points.length - 1)) * 300;
  const y = (v: number) => 70 - ((v - low) / span) * 60;
  return (
    <figure className="mt-4">
      <div className="flex gap-3">
        <svg
          viewBox="-4 0 308 80"
          preserveAspectRatio="none"
          className="flex-1 min-w-0 h-24"
          role="img"
          aria-label={`Rating over your last ${points.length} games, from ${points[0]} to ${points[points.length - 1]}. Lowest ${low}, highest ${high}.`}
        >
          {[10, 70].map((line) => (
            <line key={line} x1="0" x2="300" y1={line} y2={line} stroke="rgba(255,255,255,0.1)" vectorEffect="non-scaling-stroke" />
          ))}
          <polyline
            points={points.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div aria-hidden="true" className="flex flex-col justify-between py-1.5 text-[12px] tabular-nums text-[#9AA3B5]">
          <span>{low + span}</span>
          <span>{low}</span>
        </div>
      </div>
      <figcaption className="mt-1 text-[12px] text-[#9AA3B5]">Last {points.length} games</figcaption>
    </figure>
  );
};

const Progress: React.FC<HomeProps> = ({ profile, matchHistory, playerName, onChangePlayerName, onOpenDna, onSelectProfileBorder }) => {
  const stats = getGameStats(matchHistory);
  const achievements = getAchievements(profile, matchHistory);
  const earned = achievements.filter((a) => a.have >= a.need).length;
  const hasBorder = profile.unlockedProfileBorders.includes(ARCHMAGE_PROFILE_BORDER_ID);
  const borderOn = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;
  const percent = ({ games, points }: { games: number; points: number }) => (games ? `${Math.round((points / games) * 100)}%` : 'None yet');
  return (
    <Page>
      <section>
        <NameField label="Your name" value={playerName} onChange={onChangePlayerName} placeholder="Your name" />
        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <div className="text-[13px] text-[#9AA3B5]">Rating</div>
            <div className={`text-[44px] font-bold leading-none tabular-nums ${borderOn ? 'text-[#F6D365]' : 'text-[#F4EFE6]'}`}>{profile.elo}</div>
          </div>
          <div className="pb-1 text-right text-[14px] tabular-nums text-[#C8CFDC]">
            <div>
              {profile.wins} won, {profile.draws} drawn, {profile.losses} lost
            </div>
            <div className="text-[#9AA3B5]">Puzzles {profile.puzzleStats.rated > 0 ? profile.puzzleStats.rating : 'not rated yet'}</div>
          </div>
        </div>
        <RatingLine points={profile.eloHistory.map((h) => h.elo)} />
      </section>

      <Section title="How you play" note={stats.games === 0 ? 'Finish a game to see your numbers.' : undefined}>
        <List>
          <Row title="Average accuracy" trail={stats.accuracy === null ? 'None yet' : `${stats.accuracy}%`} />
          <Row title="Score with White" detail={gameCount(stats.asWhite.games)} trail={percent(stats.asWhite)} />
          <Row title="Score with Black" detail={gameCount(stats.asBlack.games)} trail={percent(stats.asBlack)} />
          <Row
            onClick={onOpenDna}
            testId="open-dna"
            lead={<Radar className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />}
            title="Strengths and weak spots"
            detail="Opening, tactics, defence and more, with what to train next"
          />
        </List>
      </Section>

      {stats.openings.length > 0 && (
        <Section title="Your openings">
          <List>
            {stats.openings.map((o) => (
              <Row
                key={o.name}
                title={o.name}
                detail={`${o.wins} won, ${o.draws} drawn, ${o.losses} lost`}
                trail={gameCount(o.games)}
              />
            ))}
          </List>
        </Section>
      )}

      <Section title="Achievements" aside={`${earned} of ${achievements.length}`}>
        <List columns>
          {achievements.map((a) => {
            const done = a.have >= a.need;
            return (
              <Row
                key={a.id}
                lead={<Award className={`w-6 h-6 ${done ? 'text-[#E8C967]' : 'text-[#566079]'}`} aria-hidden="true" />}
                title={a.name}
                detail={
                  <>
                    {a.detail}
                    {!done && (
                      <span className="mt-1.5 block max-w-[200px]">
                        <Bar value={a.have} of={a.need} label={`${a.have} of ${a.need}`} />
                      </span>
                    )}
                  </>
                }
                trail={done ? <Check className="w-5 h-5 text-[#8CE8C2]" aria-label="Earned" /> : `${a.have}/${a.need}`}
              />
            );
          })}
        </List>
      </Section>

      <Section title="Bots you have beaten" aside={`${BOT_TIERS.filter((b) => profile.unlockedBadges.includes(b.id)).length} of 6`}>
        <List>
          {BOT_TIERS.map((b) => {
            const won = profile.unlockedBadges.includes(b.id);
            return (
              <Row
                key={b.id}
                title={b.name}
                detail={won ? b.badgeName : `Rated ${b.elo}`}
                trail={won ? <Check className="w-5 h-5 text-[#8CE8C2]" aria-label={say('Beaten')} /> : <Lock className="w-4 h-4 text-[#8B94A7]" aria-label={say('Not yet')} />}
              />
            );
          })}
          {hasBorder && (
            <Switch
              title="Gold rating"
              detail="Your reward for clearing the Tower"
              on={borderOn}
              onChange={(on) => onSelectProfileBorder(on ? ARCHMAGE_PROFILE_BORDER_ID : 'default')}
            />
          )}
        </List>
      </Section>

      {profile.rivals.length > 0 && (
        <Section title="Friends you have played">
          <List>
            {profile.rivals.map((r) => (
              <Row
                key={r.id}
                title={r.name}
                detail={r.gamesPlayed > 0 ? `Your accuracy against them: ${getRivalAverageAccuracy(r).toFixed(0)}%` : 'No games yet'}
                trail={`${r.wins}-${r.draws}-${r.losses}`}
              />
            ))}
          </List>
        </Section>
      )}
    </Page>
  );
};

const RESULT_COLORS = { win: 'text-[#8CE8C2]', loss: 'text-[#FCA5A5]', draw: 'text-[#F0D27A]' } as const;

const Games: React.FC<HomeProps> = ({ matchHistory, onOpenReview, onImported }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (match: MatchSummary) => {
    navigator.clipboard?.writeText(match.pgn).then(() => {
      setCopied(match.id);
      window.setTimeout(() => setCopied(null), 1600);
    }, () => {});
  };
  return (
    <Page>
      <ImportGamePanel onReviewed={onImported} />
      {matchHistory.length === 0 ? (
        <Empty icon={History} title="No games yet">
          Finished games are kept here so you can go through them move by move.
        </Empty>
      ) : (
        <Section title="Your games" aside={matchHistory.length}>
          <ul className="rounded-2xl bg-[#141824] overflow-hidden divide-y divide-white/[0.06]">
            {matchHistory.map((m) => (
              <li key={m.id} className="flex items-stretch [content-visibility:auto] [contain-intrinsic-size:auto_72px]">
                <button
                  type="button"
                  onClick={() => onOpenReview(m)}
                  data-testid="open-review"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-left cursor-pointer hover:bg-[#1B2133] transition-colors duration-150"
                >
                  <span className="block text-[15px] font-semibold text-[#F4EFE6] truncate">
                    <span className={RESULT_COLORS[getOwnResult(m)]}>{getResultTitle(m)}</span> against {m.botName}
                  </span>
                  <span className="mt-0.5 block text-[13px] tabular-nums text-[#9AA3B5] truncate">
                    {getOwnAccuracy(m) === null ? (
                      <>
                        {Math.ceil(m.totalPlies / 2)} {m.totalPlies > 2 ? 'moves' : 'move'}
                        {m.openingName ? `, ${m.openingName}` : ''}
                      </>
                    ) : (
                      <>
                        {getOwnAccuracy(m)}% accuracy, {Math.ceil(m.totalPlies / 2)} {m.totalPlies > 2 ? 'moves' : 'move'}
                        {m.openingName ? `, ${m.openingName}` : ''}
                      </>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => copy(m)}
                  aria-label={`Copy the moves of the game against ${m.botName}`}
                  className="w-14 shrink-0 flex items-center justify-center text-[#9AA3B5] hover:text-[#F4EFE6] cursor-pointer"
                >
                  {copied === m.id ? <Check className="w-4 h-4 text-[#8CE8C2]" /> : <Copy className="w-4 h-4" />}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  );
};

const Settings: React.FC<HomeProps> = ({ profile, onUpdatePrefs, sync }) => {
  const { preferences } = profile;
  return (
    <Page>
      <Section
        title="Language"
        note={getLanguage() === 'en' ? undefined : 'Most lessons and the coach’s comments are in English for now.'}
      >
        <select
          aria-label={say('Language')}
          value={getLanguage()}
          onChange={(e) => switchLanguage(e.target.value as LanguageId)}
          data-testid="language"
          translate="no"
          className={`${FIELD_CLASS} cursor-pointer`}
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id} lang={l.locale}>
              {l.name}
            </option>
          ))}
        </select>
      </Section>
      <Section title="Sound and moves">
        <List>
          <Switch title="Sound" on={!preferences.muted} onChange={(on) => onUpdatePrefs({ muted: !on })} testId="settings-sound" />
          {canVibrate() && (
            <Switch
              title="Vibration"
              detail="A short buzz for moves, checks and mistakes"
              on={preferences.vibration}
              onChange={(vibration) => onUpdatePrefs({ vibration })}
              testId="settings-vibration"
            />
          )}
          <Switch
            title="Premoves"
            detail="Choose your next move while the bot is thinking"
            on={preferences.instantPremoves}
            onChange={(instantPremoves) => onUpdatePrefs({ instantPremoves })}
            testId="settings-toggle-premoves"
          />
          <Switch
            title="Always promote to a queen"
            detail="Puzzles and lessons still ask"
            on={preferences.autoQueen}
            onChange={(autoQueen) => onUpdatePrefs({ autoQueen })}
            testId="settings-auto-queen"
          />
          <Switch
            title="Confirm moves in live games"
            detail="Asks before each move, so a slip of the finger does no harm"
            on={preferences.confirmMoves}
            onChange={(confirmMoves) => onUpdatePrefs({ confirmMoves })}
            testId="settings-confirm-moves"
          />
          <Switch
            title="Touch-move rule"
            detail="A piece you touch must be moved, as at a real tournament"
            on={preferences.touchMoveIronman}
            onChange={(touchMoveIronman) => onUpdatePrefs({ touchMoveIronman })}
            testId="settings-toggle-ironman"
          />
        </List>
      </Section>
      <Section title="Help against bots" note="Always off when you play a friend.">
        <HelpSwitches preferences={preferences} onUpdatePrefs={onUpdatePrefs} />
      </Section>
      <Section title="Your progress on other phones">
        <div className="space-y-3">
          <SyncPanel sync={sync} currentElo={profile.elo} gamesHere={profile.gamesPlayed} />
          <BackupPanel currentElo={profile.elo} />
        </div>
      </Section>
      <Section title="The app">
        <div className="space-y-3">
          <UpdateCheckButton />
          <PWAInstallBanner />
          <a
            href={`${import.meta.env.BASE_URL}privacy.html`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center min-h-[44px] text-[14px] text-[#C8CFDC] underline underline-offset-4 decoration-white/25 hover:text-[#F4EFE6]"
          >
            Privacy
          </a>
        </div>
      </Section>
    </Page>
  );
};

export const YouTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.you) {
    case 'games':
      return <Games {...props} />;
    case 'look':
      return (
        <Page>
          <LookPanel profile={props.profile} onUpdatePrefs={props.onUpdatePrefs} />
        </Page>
      );
    case 'settings':
      return <Settings {...props} />;
    default:
      return <Progress {...props} />;
  }
};
