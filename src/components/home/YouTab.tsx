import React, { useState } from 'react';
import { Gold } from '../Art';
import { Award, Check, Copy, History, Lock, Target } from '../icons';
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
import { WizardAvatar } from '../WizardAvatar';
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
            <line key={line} x1="0" x2="300" y1={line} y2={line} stroke="#183480" vectorEffect="non-scaling-stroke" />
          ))}
          <polyline
            points={points.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            fill="none"
            stroke="#E9B108"
            strokeWidth="3"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div aria-hidden="true" className="flex flex-col justify-between py-1.5 text-[14px] tabular-nums text-mute">
          <span>{low + span}</span>
          <span>{low}</span>
        </div>
      </div>
      <figcaption className="mt-1 text-[14px] text-mute">Last {points.length} games</figcaption>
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
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[16px] text-mute">Training rating</div>
            <div className={`text-[72px] font-bold leading-[0.85] tabular-nums ${borderOn ? 'text-gold-hi' : 'text-ivory'}`}>{profile.elo}</div>
          </div>
          <div className="text-[15px] leading-snug tabular-nums text-soft">
            <div className="whitespace-nowrap">
              {profile.wins} won, {profile.draws} drawn, {profile.losses} lost
            </div>
            <div className="text-mute">Puzzles {profile.puzzleStats.rated > 0 ? profile.puzzleStats.rating : 'not rated yet'}</div>
          </div>
        </div>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-snug text-mute text-pretty">
          From games against bots, with help such as warnings allowed. A rating from games against people can differ.
        </p>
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
            lead={<Gold of="target" />}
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
                lead={<Award className={`w-9 h-9 ${done ? '' : 'opacity-35'}`} aria-hidden="true" />}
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
                trail={done ? <Check className="w-7 h-7 text-win" aria-label="Earned" /> : `${a.have}/${a.need}`}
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
                lead={<WizardAvatar botId={b.id} size={60} className={won ? '' : 'opacity-40'} />}
                title={b.name}
                detail={`Rated ${b.elo}`}
                trail={won ? <Check className="w-7 h-7 text-win" aria-label={say('Beaten')} /> : <Lock className="w-5 h-5 text-mute" aria-label={say('Not yet')} />}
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

const RESULT_COLORS = { win: 'text-win', loss: 'text-danger-ink', draw: 'text-soft' } as const;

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
        <Empty icon={'history'} title="No games yet">
          Finished games are kept here so you can go through them move by move.
        </Empty>
      ) : (
        <Section title="Your games" aside={matchHistory.length}>
          <ul className="list">
            {matchHistory.map((m) => (
              <li key={m.id} className="slab flex items-stretch">
                <button
                  type="button"
                  onClick={() => onOpenReview(m)}
                  data-testid="open-review"
                  className="flex-1 min-w-0 ui-press px-4 py-3 text-left cursor-pointer -outline-offset-2"
                >
                  <span className="block text-[17px] font-semibold text-ivory truncate">
                    <span className={RESULT_COLORS[getOwnResult(m)]}>{getResultTitle(m)}</span> against {m.botName}
                  </span>
                  <span className="mt-0.5 block text-[15px] tabular-nums text-mute truncate">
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
                  className="w-14 shrink-0 flex items-center justify-center text-mute hover:text-ivory cursor-pointer"
                >
                  {copied === m.id ? <Check className="w-5 h-5 text-win" /> : <Copy className="w-5 h-5" />}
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
            className="inline-flex items-center min-h-[44px] text-[14px] text-soft underline underline-offset-4 decoration-mute hover:text-ivory"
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
