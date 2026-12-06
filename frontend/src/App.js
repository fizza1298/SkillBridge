import React, { useEffect, useRef, useState } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { activities } from "./activities";
import TalkingGuide from "./components/TalkingGuide";
import "./App.css";

const icons = {
  bridge: "M3 17h18M5 17V8m14 9V8M5 9c4 5 10 5 14 0M9 12v5m6-5v5",
  home: "m3 10 9-7 9 7v10H3zm6 10v-6h6v6",
  chart: "M4 19h16M7 15v-4m5 4V6m5 9V9",
  calendar: "M4 6h16v14H4zm0 5h16M8 3v6m8-6v6m-8 6h3m2 0h3",
  mail: "M3 5h18v14H3zm0 1 9 7 9-7",
  chat: "M21 11a9 8 0 0 1-9 8H4l2-4a9 8 0 1 1 15-4zM8 11h.01m4 0h.01m4 0h.01",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  check: "m5 12 4 4L19 6",
};

function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>;
}

const storageKey = "skillbridge.practice.v1";

function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function ActivityList({ progress }) {
  return <div className="activity-grid">{activities.map(activity => (
    <Link key={activity.id} className={`activity-card ${activity.tone}`} to={`/lessons/${activity.path}`}>
      <span className={`icon-tile ${activity.tone}`}><Icon name={activity.icon} size={32} /></span>
      <h2>{activity.title}</h2>
      <span className="activity-action">{progress[activity.id]?.completed ? "Done" : progress[activity.id]?.started ? "Keep going" : "Start"} <Icon name={progress[activity.id]?.completed ? "check" : "arrow"} /></span>
    </Link>
  ))}</div>;
}

function Dashboard({ progress }) {
  const next = activities.find(item => progress[item.id]?.started && !progress[item.id]?.submitted);
  return <>
    <header className="page-heading home-heading">
      <h1>Practise for work</h1>
      <p>Pick one thing to try.</p>
    </header>
    {next && <Link className="button primary resume" to={`/lessons/${next.path}`}>Keep going: {next.title.toLowerCase()} <Icon name="arrow" /></Link>}
    <ActivityList progress={progress} />
  </>;
}

function Results({ progress }) {
  const completed = activities.filter(activity => progress[activity.id]?.completed).length;
  return <>
    <header className="page-heading"><h1>My progress</h1></header>
    <section className="panel results">
      <div className="results-heading">
        <h2>{completed} of {activities.length} activities completed</h2>
        {completed > 0 && <button type="button" className="button secondary print-button" onClick={() => window.print()}>Print summary</button>}
      </div>
      <progress value={completed} max={activities.length} aria-label="Activities completed" />
      {activities.map(activity => {
        const record = progress[activity.id];
        return <div className="result-row" key={activity.id}>
          <span className={`icon-tile ${activity.tone}`}><Icon name={activity.icon} /></span>
          <div><h3>{activity.title}</h3><p>{record?.completed ? `Done · Best score ${record.best} of ${activity.questions.length}` : record?.started ? "In progress" : "Ready to start"}</p></div>
          <Link className="text-link" to={`/lessons/${activity.path}`}>{record?.completed ? "Review" : record?.started ? "Resume" : "Start"} <Icon name="arrow" size={16} /></Link>
        </div>;
      })}
      <p className="storage-note">Saved in this browser.</p>
    </section>
  </>;
}

function Activity({ activity, record, update, startInPractice = false }) {
  const [phase, setPhase] = useState(() => record?.submitted ? "done" : startInPractice || record?.started ? "practice" : "intro");
  const [answers, setAnswers] = useState(() => Array.isArray(record?.answers) ? record.answers : []);
  const [step, setStep] = useState(() => Number.isInteger(record?.step) && record.step >= 0 && record.step < activity.questions.length ? record.step : 0);
  const [checked, setChecked] = useState(Boolean(record?.checked));
  const [showWords, setShowWords] = useState(false);
  const heading = useRef(null);
  const feedback = useRef(null);
  const question = activity.questions[step];
  const correct = answers[step] === question.answer;
  const last = step === activity.questions.length - 1;
  const score = activity.questions.filter((item, index) => answers[index] === item.answer).length;

  function focus(target) {
    requestAnimationFrame(() => target.current?.focus());
  }

  function begin() {
    update(activity.id, { started: true });
    setPhase("practice");
    focus(heading);
  }

  function select(option) {
    const next = Array.from({ length: activity.questions.length }, (_, index) => index === step ? option : answers[index] ?? null);
    setAnswers(next);
    update(activity.id, { started: true, answers: next });
  }

  function advance(event) {
    event.preventDefault();
    if (!checked) {
      if (question.options[answers[step]] === undefined) return;
      setChecked(true);
      update(activity.id, { started: true, checked: true });
      focus(feedback);
      return;
    }
    if (last) {
      setPhase("done");
      update(activity.id, { started: true, completed: true, submitted: true, best: Math.max(record?.best || 0, score) });
    } else {
      setStep(step + 1);
      setChecked(false);
      update(activity.id, { step: step + 1, checked: false });
    }
    focus(heading);
  }

  function retry() {
    setAnswers([]);
    setStep(0);
    setChecked(false);
    update(activity.id, { answers: [], submitted: false, checked: false, step: 0 });
    setPhase("practice");
    focus(heading);
  }

  const rosterReading = activity.table && step < 2
    ? activity.table.slice(1).map(([name, start, finish, pause]) => `${name} starts at ${start}, finishes at ${finish}, and has a break at ${pause}.`).join(" ")
    : null;
  const reading = checked
    ? `${correct ? "That’s right!" : "Good try."} ${question.why}`
    : [question.context, rosterReading, question.message, question.prompt, ...question.options]
      .filter(Boolean)
      .map(line => /[.!?]$/.test(line) ? line : `${line}.`)
      .join(" ");

  return <article className="activity-page">
    <header className="page-heading lesson-heading"><span className={`icon-tile ${activity.tone}`}><Icon name={activity.icon} size={30} /></span><h1>{activity.title}</h1></header>
    {phase === "intro" && <section className="panel lesson-panel">
      <TalkingGuide text={activity.scene} showWords={showWords} onShowWords={setShowWords}>
        <p className="scenario">{activity.scene}</p>
      </TalkingGuide>
      <button className="button primary" onClick={begin}>Start <Icon name="arrow" /></button>
    </section>}
    {phase === "practice" && <form className="panel lesson-panel" onSubmit={advance}>
      <div className="task-toolbar" tabIndex={-1} ref={heading}>
        <span className="step-label">Question {step + 1} of {activity.questions.length}</span>
      </div>
      <TalkingGuide key={`${step}-${checked}`} text={reading} showWords={showWords} onShowWords={setShowWords}>
        <h2>{question.prompt}</h2>
        {question.context && <p className="scenario">{question.context}</p>}
        {question.message && <p className="supervisor"><strong>Sam, your boss</strong><span>{question.message}</span></p>}
      </TalkingGuide>
      {activity.table && step < 2 && <div className="table-wrap"><table><caption>Wednesday shifts</caption><thead><tr>{activity.table[0].map(cell => <th scope="col" key={cell}>{cell}</th>)}</tr></thead>
        <tbody>{activity.table.slice(1).map(([name, ...cells]) => <tr key={name} className={name === "Alex" ? "your-shift" : undefined}><th scope="row">{name}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>}
      <fieldset key={step} className="question">
        <legend className="sr-only">{question.prompt}</legend>
        {question.options.map((option, index) => <label className={`option ${answers[step] === index ? "selected" : ""}`} key={option}>
          <input type="radio" name="answer" checked={answers[step] === index} disabled={checked} onChange={() => select(index)} /> {option}
        </label>)}
      </fieldset>
      {checked && <p className={`answer-feedback ${correct ? "correct" : ""}`} tabIndex={-1} ref={feedback}><strong>{correct ? "That’s right!" : "Good try."}</strong> {question.why}</p>}
      <button className="button primary" type="submit" disabled={!checked && question.options[answers[step]] === undefined}>{checked ? last ? "Finish" : "Next question" : "Check answer"} <Icon name={checked ? "arrow" : "check"} /></button>
    </form>}
    {phase === "done" && <section className="panel lesson-panel completion">
      <h2 tabIndex={-1} ref={heading}>You’re done!</h2>
      <p>You got {score} of {activity.questions.length} right.</p>
      <div className="button-row"><Link className="button primary" to="/">Pick another skill <Icon name="arrow" /></Link><button className="button secondary" type="button" onClick={retry}>Try again</button></div>
    </section>}
    {activity.draft && <details className="panel writing">
      <summary>Write your own email</summary>
      <label className="sr-only" htmlFor="draft">Your email</label>
      <textarea id="draft" rows={5} maxLength={2500} value={record?.draft || ""} onChange={event => update(activity.id, { started: true, draft: event.target.value })} />
      <details><summary>See an example</summary><p className="sample-email">{activity.example}</p></details>
    </details>}
  </article>;
}

function Layout() {
  const [progress, setProgress] = useState(readProgress);
  const [storageFailure, setStorageFailure] = useState(false);
  const { pathname } = useLocation();
  const main = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      setStorageFailure(true);
    }
  }, [progress]);

  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [pathname]);

  function update(id, changes) {
    setProgress(previous => ({ ...previous, [id]: { ...previous[id], ...changes } }));
  }

  function lesson(activity, startInPractice = false) {
    return <Activity key={pathname} activity={activity} record={progress[activity.id]} update={update} startInPractice={startInPractice} />;
  }

  return <div className="app-layout">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="sidebar">
      <Link className="brand" to="/"><span className="brand-icon"><Icon name="bridge" size={24} /></span>SkillBridge</Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink end to="/"><Icon name="home" /> Home</NavLink>
        <NavLink to="/progress"><Icon name="chart" /> My progress</NavLink>
      </nav>
    </aside>
    <main id="main" tabIndex={-1} ref={main} className="main-content">
      {storageFailure && <p className="notice" role="status">We couldn’t save your progress. You can keep going on this page.</p>}
      <Routes>
        <Route path="/" element={<Dashboard progress={progress} />} />
        <Route path="/lessons" element={<Dashboard progress={progress} />} />
        <Route path="/progress" element={<Results progress={progress} />} />
        {activities.map(activity => <Route key={activity.id} path={`/lessons/${activity.path}`} element={lesson(activity)} />)}
        <Route path="/lessons/roster-questions" element={lesson(activities[0], true)} />
        <Route path="/lessons/email-quiz" element={lesson(activities[1], true)} />
        <Route path="/chat" element={lesson(activities[2], true)} />
        <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link className="text-link" to="/">Go home <Icon name="arrow" size={17} /></Link></section>} />
      </Routes>
    </main>
  </div>;
}

export default function App() {
  return <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Layout /></BrowserRouter>;
}
