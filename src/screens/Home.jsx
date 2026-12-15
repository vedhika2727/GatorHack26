import { useMemo } from 'react';
import Icon from '../components/Icon.jsx';
import Chip from '../components/Chip.jsx';
import { BandChart } from '../components/Viz.jsx';
import FunctionTwin from '../core/twin.js';
import Trends from '../core/trends.js';
import Scans from '../core/scans.js';
import { checkinsForTwin, hasExcludedPhysicalMeasurements } from '../core/checkinSource.js';
import { useStore } from '../store.jsx';
import { fmtDate, greeting, today } from '../lib/format.js';

export default function Home({ go }) {
  const { user, checkins, scans } = useStore();
  const twinInputs = useMemo(
    () => checkinsForTwin(checkins, user?.mode === 'demo'),
    [checkins, user?.mode],
  );
  const twin = useMemo(() => FunctionTwin.run(twinInputs), [twinInputs]);
  const last = checkins[checkins.length - 1];
  const step = twin[twin.length - 1];
  const flags = checkins.length > 1 ? Trends.compare(twinInputs[0], twinInputs[twinInputs.length - 1]) : [];
  const level = flags.length ? Trends.overall(flags) : null;
  const doneToday = last?.date === today() && !last.demo;
  const groups = Scans.groupOpinions(scans);
  const opinionGroups = groups.filter((g) => g.length > 1).length;

  const sinceLast = twinInputs.length > 1 ? Trends.compare(twinInputs[twinInputs.length - 2], twinInputs[twinInputs.length - 1]) : [];
  return (
    <div className="wrap wide home-ed">
      <section className="ed-hero" aria-labelledby="greet-h">
        <div>
          <p className="mono ed-kicker">{fmtDate(today())}{last ? ` · cycle ${last.cycle} done` : ''}</p>
          <h1 id="greet-h">{greeting()},<br />{user.name}.</h1>
        </div>
        <div className="ed-next">
          <p className="mono ed-kicker">{doneToday ? 'Today' : 'Before your next infusion'}</p>
          <p className="ed-next-t">{doneToday ? 'You’ve checked in today. Your twin and report are up to date.' : checkins.length ? 'A two-minute check-in: three questions, a short walk, standing still, and a tap test.' : 'Set your starting point with a first two-minute check-in.'}</p>
          <button type="button" className="btn primary" onClick={() => go(doneToday ? 'twin' : 'checkin')}>
            {doneToday ? 'See my twin' : checkins.length ? 'Start check-in' : 'Do your first check-in'} <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </section>

      {checkins.length > 0 && (
        <section className="ed-twin" aria-labelledby="twin-sum">
          <div className="ed-twin-chart">
            <div className="ed-twin-head">
              <div>
                <p className="mono ed-kicker">Your function twin</p>
                <h2 id="twin-sum">{checkins.length === 1 ? 'Your starting point is set.' : `${Math.round(step.score)} of 100 at cycle ${last.cycle}`}</h2>
              </div>
              {level && <Chip level={level} />}
            </div>
            <p className="muted">{checkins.length === 1 ? 'Your twin starts learning at your next check-in.' : `100 is how you were at your first check-in. Likely between ${Math.round(step.scoreLow)} and ${Math.round(step.scoreHigh)}.`}</p>
            {checkins.length > 1 && <BandChart steps={twin} selected={twin.length - 1} />}
          </div>
          <aside className="ed-side">
            <p className="mono ed-kicker">Since last time</p>
            {checkins.length < 2 ? <p className="muted">Changes appear after your second check-in.</p>
              : sinceLast.length ? <ul className="ed-notes">{sinceLast.slice(0, 4).map((f) => <li key={f.id}>{f.text.replace(/ than at baseline/, ' than last time').replace(/\(baseline:? /, '(last time ')}</li>)}</ul>
              : <p>No reported symptom or eligible recorded measurement change crossed the comparison thresholds.</p>}
            {step.surprise !== 'none' && <p className="fine">{FunctionTwin.interpretation(step, flags.length > 0)}</p>}
            <p className="fine">Experimental, unvalidated estimate; its range is model uncertainty, not a clinical confidence interval.</p>
            {user?.mode === 'demo'
              ? <p className="fine">This is a fictional demo estimate using simulated measurements.</p>
              : hasExcludedPhysicalMeasurements(checkins)
                ? <p className="fine">Sample or unverified physical measurements are excluded from this personal estimate.</p>
                : null}
            <button type="button" className="linkish" onClick={() => go('twin')}>Open my twin</button>
          </aside>
        </section>
      )}

      <section className="home-more" aria-label="Also in Steadi">
        <button type="button" onClick={() => go('report')}><Icon name="report" size={20} /><span><b>Share with your care team</b><small>One page with what changed and your questions.</small></span><Icon name="arrowRight" size={18} /></button>
        <button type="button" onClick={() => go('scans')}><Icon name="scan" size={20} /><span><b>Scan reports</b><small>{scans.length ? `${scans.length} added${opinionGroups ? ', with a second opinion' : ''}.` : 'Optional. Add a radiology report to see it next to your check-ins.'}</small></span><Icon name="arrowRight" size={18} /></button>
      </section>
    </div>
  );
}
