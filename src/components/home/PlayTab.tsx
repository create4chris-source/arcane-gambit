import React, { useState } from 'react';
import type { Color } from 'chess.js';
import { BookOpen, CalendarCheck, Check, Lock, Play, Trophy, Users } from '../icons';
import stage from '../../art/stage.webp';
import { prepareMaia } from '../../chess/maia/client';
import { BOT_TIERS, getBotById, HUMAN_TIERS, isHumanBot, isMatchBot, MATCH_MAX, MATCH_MIN, matchBotId } from '../../chess/bots';
import {
  computeGrandPrixStandings,
  formatGrandPrixPoints,
  getNextPlayerPairing,
  GRAND_PRIX_TOTAL_ROUNDS,
} from '../../chess/grandPrix';
import {
  buildStartFen,
  EMPTY_BOARD_FEN,
  findPositionProblem,
  readPosition,
  START_CHOICES,
  START_FEN,
  type StartId,
} from '../../chess/startPositions';
import { getPieceFinish, getTowerFloor, TOWER_FLOORS } from '../../chess/tower';
import { say } from '../../i18n/language';
import { MiniBoard } from '../MiniBoard';
import { TimeControlPicker } from '../TimeControlPicker';
import { botArt, WizardAvatar } from '../WizardAvatar';
import { PositionEditor } from './PositionEditor';
import { TodayPanel, useTodayPlan } from './TodayPanel';
import type { HomeProps } from './types';
import { Choice, List, Page, PlayButton, QUIET_BUTTON, Row, Section, Switch } from './ui';

const LEVELS = ['Beginner', 'Casual', 'Club player', 'Strong', 'Expert', 'Grandmaster'];
const OWN_POSITION_KEY = 'arcane_own_position';

/** The position someone set up is still there after they have played it. */
const loadOwnPosition = (): string => {
  try {
    return localStorage.getItem(OWN_POSITION_KEY) || START_FEN;
  } catch {
    return START_FEN;
  }
};
const saveOwnPosition = (fen: string): void => {
  try {
    localStorage.setItem(OWN_POSITION_KEY, fen);
  } catch {
    // only kept for this visit
  }
};

type Side = Color | 'random';
const pickSide = (side: Side): Color => (side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side);

/** A component, so that its text is looked up when it is shown and not before the language has loaded. */
const SideLabel: React.FC<{ fill: string; text: string }> = ({ fill, text }) => (
  <>
    <span aria-hidden="true" className="keep w-4 h-4 rounded-full ring-1 ring-mute shrink-0" style={{ background: fill }} />
    {text}
  </>
);
export const SIDE_OPTIONS = [
  { id: 'w', name: 'Play White', label: <SideLabel fill="#F4EFE6" text="White" /> },
  { id: 'random', name: 'Random side', label: <SideLabel fill="linear-gradient(90deg,#F4EFE6 50%,#0B0D14 50%)" text="Random" /> },
  { id: 'b', name: 'Play Black', label: <SideLabel fill="#0B0D14" text="Black" /> },
] as const;

/** Games that are still going, shown above everything else. */
const Unfinished: React.FC<HomeProps> = ({ savedGame, onResumeGame, savedLiveFriend, isLiveFriendWaiting, onRejoinLive }) => {
  if (!savedGame && savedLiveFriend === null) return null;
  const count = savedGame ? Math.ceil(savedGame.moves.length / 2) : 0;
  const against =
    savedGame?.mode === 'bot' || savedGame?.mode === 'tower'
      ? `against ${getBotById(savedGame.mode === 'tower' ? getTowerFloor(savedGame.towerFloor ?? 1).botId : savedGame.botId).name}`
      : savedGame?.mode === 'analysis'
        ? 'on the practice board'
        : 'with a friend';
  return (
    <List>
      {savedLiveFriend !== null && (
        <Row
          onClick={onRejoinLive}
          testId="rejoin-live"
          lead={<Users className="w-9 h-9" />}
          title={
            isLiveFriendWaiting
              ? `${savedLiveFriend || 'Your friend'} is waiting for you`
              : savedLiveFriend
                ? `Live game with ${savedLiveFriend}`
                : 'Your live invite is still open'
          }
          detail="Go back to it"
        />
      )}
      {savedGame && (
        <Row
          onClick={onResumeGame}
          testId="resume-saved-match"
          lead={<Play className="w-9 h-9" aria-hidden="true" />}
          title="Continue your game"
          detail={`${count} ${count === 1 ? 'move' : 'moves'} played ${against}`}
        />
      )}
    </List>
  );
};

/** A line on the main page that leads to the day's plan, gone once it is finished. */
const TodayRow: React.FC<HomeProps> = (props) => {
  const { profile, onGo } = props;
  const tasks = useTodayPlan(props);
  const done = tasks.filter((t) => t.done).length;
  if (done === tasks.length) return null;
  const isNew = profile.gamesPlayed === 0 && profile.puzzleStats.totalSolved === 0;
  return (
    <List>
      <Row
        onClick={() => (isNew ? onGo('learn', 'basics') : onGo('play', 'today'))}
        testId={isNew ? 'start-here' : 'today-row'}
        lead={
          isNew ? (
            <BookOpen className="w-8 h-8" aria-hidden="true" />
          ) : (
            <CalendarCheck className="w-8 h-8" aria-hidden="true" />
          )
        }
        title={isNew ? 'New to chess? Start here' : 'Your plan for today'}
        detail={isNew ? 'From the rules to your first win, step by step' : tasks.find((t) => !t.done)?.title}
        trail={isNew ? undefined : `${done} of ${tasks.length}`}
      />
    </List>
  );
};

const Bots: React.FC<HomeProps> = (props) => {
  const { profile, botId, onSelectBot, playerColor, onSelectColor, onStartGame, onUpdatePrefs, savedGame, savedLiveFriend } = props;
  const [side, setSide] = useState<Side>(playerColor);
  const bot = getBotById(botId);
  const { preferences } = profile;
  const isMatch = isMatchBot(botId);
  const level = Math.min(MATCH_MAX, Math.max(MATCH_MIN, bot.elo));
  const beaten = profile.unlockedBadges.includes(bot.id);
  const isNew = profile.gamesPlayed === 0 && profile.puzzleStats.totalSolved === 0;
  return (
    <Page
      action={
        <PlayButton onClick={() => onStartGame('bot', pickSide(side))} testId="play-bot">
          {isMatch ? `Play at level ${bot.elo}` : `Play against ${isHumanBot(bot.id) ? `the ${bot.name.toLowerCase()}` : bot.name}`}
        </PlayButton>
      }
    >
      <div className="bleed md:grid md:grid-cols-2 md:gap-x-8 md:items-start">
        <div>
          {(savedGame || savedLiveFriend !== null) && <Unfinished {...props} />}
          {isNew && <TodayRow {...props} />}
          <div className="relative h-[212px] sm:h-[300px] short:h-[190px] overflow-hidden bg-void" data-testid="bot-stage">
            <img src={stage} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_72%]" />
            <img
              key={botArt(bot.id)}
              src={botArt(bot.id)}
              alt=""
              className="bot-arrive absolute left-[2%] sm:left-[6%] bottom-[6%] h-[90%] drop-shadow-[0_14px_10px_rgba(0,0,0,0.65)]"
            />
            <div className="absolute inset-y-0 right-0 w-[52%] pr-4 flex flex-col justify-center [text-shadow:0_1px_8px_#0B0D14,0_0_2px_#0B0D14]">
              <h1 className="font-display text-[27px] sm:text-[32px] font-bold leading-[1.05] text-ivory text-balance">{bot.name}</h1>
              <p className="mt-1.5 text-[16px] font-semibold leading-tight tabular-nums text-soft">
                {isHumanBot(bot.id) ? 'Human style' : LEVELS[bot.tier - 1]}, about {bot.elo}
              </p>
              {beaten && (
                <p className="mt-1.5 text-[15px] font-semibold text-win flex items-center gap-1">
                  <Check className="w-5 h-5" aria-hidden="true" /> Beaten
                </p>
              )}
            </div>
          </div>
          <div role="group" aria-label="Choose a bot" className="grid grid-cols-6">
            {BOT_TIERS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBot(b.id)}
                aria-pressed={b.id === bot.id}
                data-testid={`bot-${b.id}`}
                className={`min-w-0 pt-1.5 pb-1.5 flex flex-col items-center cursor-pointer -outline-offset-2 transition-colors duration-150 ${
                  b.id === bot.id ? 'lit' : `${i % 2 ? 'bg-tile' : 'bg-raised'} hover:bg-slate`
                }`}
              >
                <span className="sr-only">{b.name}</span>
                <span className="sr-only">{LEVELS[b.tier - 1]}</span>
                <img src={botArt(b.id)} alt="" className="h-12 sm:h-16 w-full object-contain" />
                <span className="mt-1 text-[15px] font-semibold leading-none tabular-nums text-soft">{b.elo}</span>
              </button>
            ))}
          </div>
          <div className="px-4 pt-3 pb-1 bg-edge">
            <label htmlFor="bot-level" className="flex items-baseline justify-between text-[15px] font-semibold text-soft">
              Or set the exact level <span className="text-[20px] leading-none tabular-nums text-ivory">{level}</span>
            </label>
            <input
              id="bot-level"
              type="range"
              min={MATCH_MIN}
              max={MATCH_MAX}
              step={50}
              value={level}
              style={{ '--at': `${((level - MATCH_MIN) / (MATCH_MAX - MATCH_MIN)) * 100}%` } as React.CSSProperties}
              onChange={(e) => onSelectBot(matchBotId(Number(e.target.value)))}
              onClick={() => !isMatch && onSelectBot(matchBotId(level))}
              data-testid="bot-level"
              className="ruler w-full h-11"
            />
          </div>
          <p className="px-4 sm:px-0 pt-3 text-[16px] leading-relaxed text-soft text-pretty">
            {bot.description}
            {bot.maia && ' Needs a connection the first time (1.3 MB), then works offline.'}
          </p>
        </div>

        <div className="mt-6 md:mt-0 space-y-6">
          <div>
            <h2 className="mb-2 px-4 sm:px-0 text-[15px] font-semibold text-soft">Your side</h2>
            <Choice
              label="Your side"
              value={side}
              options={SIDE_OPTIONS}
              onChange={(next) => {
                setSide(next);
                if (next !== 'random') onSelectColor(next);
              }}
              testId="side"
            />
          </div>
          <div className="[--gutter:1rem] px-4 sm:px-0 sm:[--gutter:0rem]">
            <TimeControlPicker value={preferences.timeControl} onChange={(timeControl) => onUpdatePrefs({ timeControl })} testId="clock" />
          </div>
          <div>
            <h2 className="mb-2 px-4 sm:px-0 text-[15px] font-semibold text-soft">Or one that plays like a person</h2>
            <div role="group" aria-label="Bots that play like people" className="grid grid-cols-3 gap-px">
              {HUMAN_TIERS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={b.id === bot.id}
                  data-testid={`bot-${b.id}`}
                  onClick={() => {
                    onSelectBot(b.id);
                    prepareMaia(b.maia!);
                  }}
                  className={`min-h-[60px] px-1 flex flex-col items-center justify-center cursor-pointer -outline-offset-2 transition-colors duration-150 ${
                    b.id === bot.id ? 'lit' : 'bg-tile-2 hover:bg-raised'
                  }`}
                >
                  <span className="text-[16px] font-semibold leading-tight text-ivory">{b.name.split(' ')[0]}</span>
                  <span className="text-[15px] leading-tight tabular-nums text-mute">{b.elo}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isNew && <TodayRow {...props} />}

      <Section title="Help during the game" note="A game counts for your rating as long as you do not use suggestions or Rewind.">
        <List>
          <Switch
            title="Warn me before I lose a piece"
            detail="Asks before a careless move"
            locked={preferences.timeControl !== 'none' ? 'Only in games without a clock' : undefined}
            on={preferences.safetyCheck}
            onChange={(safetyCheck) => onUpdatePrefs({ safetyCheck })}
            testId="toggle-safety"
          />
          <Switch
            title="Suggest moves"
            detail="Shows a good move with an arrow on your turn"
            on={preferences.moveSuggestions}
            onChange={(moveSuggestions) => onUpdatePrefs({ moveSuggestions })}
            testId="toggle-suggestions"
          />
          <Switch
            title="Allow Rewind"
            detail="Take back a move and try again"
            on={preferences.trainingMode}
            onChange={(trainingMode) => onUpdatePrefs({ trainingMode })}
            testId="toggle-rewind"
          />
        </List>
      </Section>
    </Page>
  );
};

const Tower: React.FC<HomeProps> = ({ profile, towerFloor, onSelectTowerFloor, onStartTower }) => {
  const [trialOn, setTrialOn] = useState(false);
  const { highestUnlockedFloor, clearedFloors, trialClearedFloors } = profile.towerProgress;
  const floor = getTowerFloor(Math.min(towerFloor, highestUnlockedFloor));
  const trial = trialOn && floor.trial ? floor.trial : null;
  return (
    <Page
      action={
        <PlayButton onClick={() => onStartTower(floor.floor, Boolean(trial))} testId="play-tower">
          {trial ? `Play floor ${floor.floor}, harder` : `Play floor ${floor.floor}`}
        </PlayButton>
      }
    >
      <Section
        title="Climb the Tower"
        note="Six bots, each stronger than the last. Beat one to open the next floor and win a new look for your pieces."
        aside={`${clearedFloors.length} of 6`}
      >
        <List>
          {[...TOWER_FLOORS].reverse().map((f) => {
            const locked = f.floor > highestUnlockedFloor;
            const bot = getBotById(f.botId);
            return (
              <Row
                key={f.floor}
                onClick={() => onSelectTowerFloor(f.floor)}
                disabled={locked}
                selected={f.floor === floor.floor}
                testId={`tower-floor-${f.floor}`}
                lead={<WizardAvatar botId={bot.id} size={72} />}
                title={`${f.floor}. ${f.realmTitle}`}
                detail={`${bot.name}, ${bot.elo}. Wins you ${getPieceFinish(f.rewardFinishId).name}`}
                trail={
                  locked ? (
                    <Lock className="w-5 h-5 text-mute" aria-label={say('Locked')} />
                  ) : clearedFloors.includes(f.floor) ? (
                    <Check className="w-7 h-7 text-win" aria-label="Cleared" />
                  ) : (
                    ''
                  )
                }
              />
            );
          })}
        </List>
      </Section>
      {floor.trial && (
        <List>
          <Switch
            title={`Harder: ${floor.trial.name}${trialClearedFloors.includes(floor.floor) ? ' (done)' : ''}`}
            detail={floor.trial.description}
            on={trialOn}
            onChange={setTrialOn}
            testId="toggle-trial"
          />
        </List>
      )}
    </Page>
  );
};

const Tournament: React.FC<HomeProps> = ({ profile, onStartTournament, onPlayTournamentRound }) => {
  const { grandPrix, grandPrixTrophies } = profile;
  const next = grandPrix && grandPrix.status !== 'completed' ? getNextPlayerPairing(grandPrix) : null;
  const standings = grandPrix ? computeGrandPrixStandings(grandPrix) : [];
  const place = standings.find((row) => row.participant.isPlayer)?.rank ?? 0;
  const won = grandPrix?.winnerId === 'player';
  return (
    <Page
      action={
        next ? (
          <PlayButton onClick={() => onPlayTournamentRound(next.round, next.opponent.botId ?? 'novice', next.playerColor)} testId="play-round">
            Play round {next.round}
          </PlayButton>
        ) : (
          <PlayButton onClick={onStartTournament} testId="start-tournament">
            {grandPrix ? 'Start a new tournament' : 'Start a tournament'}
          </PlayButton>
        )
      }
    >
      <Section
        title={
          !grandPrix
            ? 'Six players, five rounds'
            : next
              ? `Round ${next.round} of ${GRAND_PRIX_TOTAL_ROUNDS}`
              : won
                ? 'You won the tournament'
                : `You finished in place ${place}`
        }
        note={
          !grandPrix
            ? 'You meet five bots once each. A win is 1 point and a draw is half. The most points wins the trophy.'
            : next
              ? `You play ${next.playerColor === 'w' ? 'White' : 'Black'} against ${next.opponent.name}, rated ${next.opponent.elo}.`
              : 'Start another one whenever you like.'
        }
        aside={
          grandPrixTrophies > 0 ? (
            <span className="flex items-center gap-1.5">
              <Trophy className="w-5 h-5" aria-hidden="true" /> {grandPrixTrophies} won
            </span>
          ) : undefined
        }
      >
        <List>
          {grandPrix
            ? standings.map((row) => (
                <Row
                  key={row.participant.id}
                  selected={row.participant.isPlayer}
                  lead={
                    row.participant.botId ? (
                      <WizardAvatar botId={row.participant.botId} size={72} />
                    ) : (
                      <span className="font-display text-[34px] font-bold leading-none">{row.participant.name.slice(0, 1).toUpperCase()}</span>
                    )
                  }
                  title={`${row.rank}. ${row.participant.name}`}
                  detail={`${row.wins} won, ${row.draws} drawn, ${row.losses} lost`}
                  trail={<strong className="text-[24px] leading-none text-ivory">{formatGrandPrixPoints(row.points)}</strong>}
                />
              ))
            : BOT_TIERS.slice(0, 5).map((bot) => (
                <Row key={bot.id} lead={<WizardAvatar botId={bot.id} size={72} />} title={bot.name} detail={LEVELS[bot.tier - 1]} trail={bot.elo} />
              ))}
        </List>
      </Section>
      {next && (
        <button type="button" onClick={onStartTournament} className={`${QUIET_BUTTON} w-full`} data-testid="restart-tournament">
          Start this tournament over
        </button>
      )}
    </Page>
  );
};

const Practice: React.FC<HomeProps> = ({ profile, botId, playerColor, onStartGame, onGo }) => {
  const [against, setAgainst] = useState<'board' | 'bot'>('board');
  const [start, setStart] = useState<StartId>('normal');
  const [side, setSide] = useState<Side>(playerColor);
  const [fen, setFen] = useState(loadOwnPosition);
  const [problem, setProblem] = useState<string | null>(null);
  const bot = getBotById(botId);
  const { theme, boardColor } = profile.preferences;
  const choices = START_CHOICES.filter((c) => against === 'bot' || !['no_queen', 'no_rook'].includes(c.id));
  const chosen = choices.some((c) => c.id === start) ? start : 'normal';
  const begin = () => {
    const color = pickSide(side);
    if (chosen === 'paste') {
      const issue = findPositionProblem(fen);
      setProblem(issue);
      if (issue) return;
    }
    const own = fen.trim();
    const startFen = chosen === 'paste' ? (own === START_FEN ? null : own) : buildStartFen(chosen, color);
    onStartGame(against === 'bot' ? 'bot' : 'analysis', color, startFen);
  };
  return (
    <Page
      action={
        <PlayButton onClick={begin} testId="play-practice">
          {against === 'bot' ? `Play ${bot.name}` : 'Open the board'}
        </PlayButton>
      }
    >
      <Section
        title="Practise freely"
        note={
          against === 'board'
            ? 'Move both sides, get every move graded and see the best reply. Nothing here changes your rating.'
            : 'Play a bot from an unusual start. Games from the normal position count for your rating, the others do not.'
        }
      >
        <Choice
          label="Practise against"
          value={against}
          options={[
            { id: 'board', label: 'Free board' },
            { id: 'bot', label: 'Against a bot' },
          ]}
          onChange={setAgainst}
        />
      </Section>
      {against === 'bot' && (
        <div className="space-y-3">
          <List>
            <Row
              onClick={() => onGo('play', 'bots')}
              lead={<WizardAvatar botId={bot.id} size={72} />}
              title={bot.name}
              detail={`${LEVELS[bot.tier - 1]}, about ${bot.elo}. Tap to change`}
            />
          </List>
          <Choice label="Your side" value={side} options={SIDE_OPTIONS} onChange={setSide} />
        </div>
      )}
      <Section title="Starting position">
        <List>
          {choices.map((choice) => (
            <Row
              key={choice.id}
              onClick={() => {
                setStart(choice.id);
                setProblem(null);
              }}
              selected={choice.id === chosen}
              testId={`start-${choice.id}`}
              lead={
                <MiniBoard
                  fen={
                    choice.id === 'shuffle'
                      ? 'bqnnrkrb/pppppppp/8/8/8/8/PPPPPPPP/BQNNRKRB'
                      : choice.id === 'paste'
                        ? readPosition(fen)
                          ? fen.trim()
                          : EMPTY_BOARD_FEN
                        : (buildStartFen(choice.id, 'w') ?? START_FEN)
                  }
                  theme={theme}
                  boardColor={boardColor}
                  size={72}
                />
              }
              title={choice.name}
              detail={choice.detail}
              trail=""
            />
          ))}
        </List>
        {chosen === 'paste' && (
          <PositionEditor
            fen={fen}
            onChange={(next) => {
              setFen(next);
              setProblem(null);
              saveOwnPosition(next);
            }}
            problem={problem}
            theme={theme}
            boardColor={boardColor}
          />
        )}
      </Section>
    </Page>
  );
};

export const PlayTab: React.FC<HomeProps> = (props) => {
  switch (props.place.segments.play) {
    case 'today':
      return <TodayPanel {...props} />;
    case 'tower':
      return <Tower {...props} />;
    case 'tournament':
      return <Tournament {...props} />;
    case 'practice':
      return <Practice {...props} />;
    default:
      return <Bots {...props} />;
  }
};
