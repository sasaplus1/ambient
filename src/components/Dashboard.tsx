import { useEffect, useState } from 'preact/hooks';

import { useMediaQuery } from '../hooks/useMediaQuery';
import { useRecentActivity } from '../hooks/useRecentActivity';
import { isNearSquare } from '../lib/aspect';
import type { FaceId } from '../lib/faces';
import { displayText, settingsText } from '../state/locale';
import { settings, updateSettings } from '../state/settings';

import { AmbientModeButton } from './AmbientModeButton';
import { Background } from './Background';
import { Calendar } from './Calendar';
import { Clock } from './clock/Clock';
import { DateDisplay } from './DateDisplay';
import { DebugOverlay } from './debug/DebugOverlay';
import { DialSettings } from './dial/DialSettings';
import { SettingsButton } from './settings/SettingsButton';
import { SettingsOverlay } from './settings/SettingsOverlay';
import { type Face, SingleFaceView } from './SingleFaceView';
import { ThemeBackdrop } from './ThemeBackdrop';
import { Footer } from './Footer';
import { Forecast } from './weather/Forecast';
import { Weather } from './weather/Weather';

/** How long the controls stay up after the screen is touched. */
const CONTROLS_IDLE_MS = 4_000;

/**
 * Near enough to square that two blocks side by side, or stacked, would each
 * be left with half of a small screen.
 */
const SQUARE_SCREEN = '(min-aspect-ratio: 4/5) and (max-aspect-ratio: 5/4)';

/*
 * A round screen's browser can keep its bars up and leave a wide strip, which
 * the viewport alone would give to the grid. The screen itself is still round.
 */
const squareDevice = () => isNearSquare(screen.width, screen.height);

const FACE_MENU_MS = 4_000;

/**
 * Three states rather than a flag, because on the way out the settings are
 * still on screen. The panel reports when its fade has finished, and only then
 * is it taken away.
 */
type SettingsState = 'closed' | 'open' | 'closing';

export function Dashboard() {
  const {
    showClock,
    showDate,
    showWeather,
    showForecast,
    showCalendar,
    showDebug,
    clockType,
    controlsSeen,
  } = settings.value;
  const [settingsState, setSettingsState] = useState<SettingsState>('closed');
  const single = useMediaQuery(SQUARE_SCREEN) || squareDevice();
  const [faceMenuOpen, setFaceMenuOpen] = useState(false);
  const [settingsFace, setSettingsFace] = useState<FaceId>();

  useEffect(() => {
    if (!faceMenuOpen) {
      return;
    }

    const timer = window.setTimeout(() => setFaceMenuOpen(false), FACE_MENU_MS);

    return () => window.clearTimeout(timer);
  }, [faceMenuOpen]);

  const openSettings = () => {
    setFaceMenuOpen(false);
    setSettingsState('open');
    updateSettings({ controlsSeen: true });
  };

  /*
   * The corner controls rest almost invisible, which suits a screen that is
   * looked at rather than used - but a first visitor would never find them. So
   * they stay up until they have been used once, and after that only come back
   * when someone reaches for them.
   */
  const recentlyTouched = useRecentActivity(CONTROLS_IDLE_MS);
  const controlsVisible = !controlsSeen || recentlyTouched;

  const date = showDate && <DateDisplay />;
  const weather = showWeather && <Weather />;
  // Gates itself on the setting, and stands without today's reading beside it
  const forecast = <Forecast />;
  const calendar = showCalendar && <Calendar />;
  const clock = showClock && <Clock />;

  /*
   * Which block the clock belongs to depends on what kind of clock it is.
   *
   * A digital clock is type, so it reads as one column with the date above and
   * the weather below. An analog face is a drawing, and putting text either side
   * of it only competes with it - so it stands on its own and the calendar takes
   * the middle of the text column instead.
   */
  const stack =
    clockType === 'analog' ? (
      <div class="dashboard__stack">
        {date}
        {calendar}
        {weather}
        {forecast}
      </div>
    ) : (
      <div class="dashboard__stack">
        {date}
        {clock}
        {weather}
        {forecast}
      </div>
    );

  const faces: Face[] = [];

  if (single) {
    if (showClock) {
      faces.push({ id: 'clock', content: <Clock /> });
    }

    if (showCalendar) {
      faces.push({
        id: 'calendar',
        content: (
          <>
            {date}
            {calendar}
          </>
        ),
      });
    }

    if (showWeather || showForecast) {
      faces.push({
        id: 'weather',
        content: (
          <>
            {weather}
            {forecast}
            <Footer />
          </>
        ),
      });
    }
  }

  const home: FaceId | undefined = faces[0]?.id;

  return (
    <div class="dashboard" data-layout={single ? 'single' : 'grid'}>
      <ThemeBackdrop />
      <Background />

      {/*
        The pixel shift moves a layer of its own rather than .dashboard itself.
        The backdrops behind it are fixed, and a transform on their ancestor
        would make them the thing that moves - taking the edge of the screen
        with them. A layer of its own also leaves the transform free for a
        future rotation to take, without the two overwriting each other.
      */}
      <div class="pixel-shift">
        {single ? (
          home && (
            <SingleFaceView
              faces={faces}
              home={home}
              paused={settingsState !== 'closed'}
              shown={settingsState === 'closed' ? undefined : settingsFace}
              onTap={() => setFaceMenuOpen(true)}
            />
          )
        ) : (
          <div class="dashboard__widgets">
            {clockType === 'analog' ? (
              <>
                {clock}
                {stack}
              </>
            ) : (
              <>
                {stack}
                {calendar}
              </>
            )}
          </div>
        )}
      </div>

      {!single && <Footer />}

      {/*
        Hidden while the settings are open: it would cover the rows behind it.
        It sits above the panel, so it waits out the fade rather than arriving
        on top of one.
      */}
      {showDebug && settingsState === 'closed' && <DebugOverlay />}

      {settingsState !== 'closed' && single && (
        <DialSettings
          onClose={() => setSettingsState('closed')}
          onFace={setSettingsFace}
        />
      )}

      {settingsState !== 'closed' && !single && (
        <SettingsOverlay
          closing={settingsState === 'closing'}
          onClose={() => setSettingsState('closing')}
          onClosed={() => setSettingsState('closed')}
        />
      )}

      {/* Back underneath the panel as it fades, rather than after it has gone */}
      {settingsState !== 'open' &&
        (single ? (
          <div
            class="face-menu"
            data-open={faceMenuOpen}
            inert={!faceMenuOpen}
          >
            <button
              type="button"
              class="face-menu__backdrop"
              aria-label={settingsText('settings.close')}
              onClick={() => setFaceMenuOpen(false)}
            />
            <div class="face-menu__actions">
              <AmbientModeButton
                caption={
                  <>
                    <span class="captioned-button__label">
                      {displayText('menu.ambient')}
                    </span>
                    <span class="captioned-button__hint">
                      {displayText('menu.ambientHint')}
                    </span>
                  </>
                }
              />
              <div class="captioned-button">
                <SettingsButton onClick={openSettings} />
                <span class="captioned-button__label">
                  {displayText('menu.settings')}
                </span>
              </div>
            </div>
            <p class="face-menu__note">{displayText('menu.swipe')}</p>
          </div>
        ) : (
          <div class="dashboard__controls" data-visible={controlsVisible}>
            <AmbientModeButton />
            <SettingsButton onClick={openSettings} />
          </div>
        ))}
    </div>
  );
}
