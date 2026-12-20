import { placeStage, runOf } from "../../server/stages.js";
import { Pill } from "../components.jsx";
import { useT } from "../i18n/index.jsx";

export { placeStage, runOf };

const stagesOf = others => [...new Set(others.map(s => Number(s.stage)))].sort((a, b) => a - b);
const namesAt = (others, stage, t) => [...new Set(others.filter(s => Number(s.stage) === stage).map(s => t(s.title) || t("Unnamed step")))].join(" / ");

// "In parallel with Survey" or "After Collect documents".
export const runText = ({ run, at }, others, t) => (run === "first" ? t("First") : `${t(run === "with" ? "In parallel with" : "After")}: ${namesAt(others, at, t)}`);

// Choose whether a step runs one after another or in parallel, and where.
export function StagePicker({ name, others, value, onChange }) {
  const t = useT(), stages = stagesOf(others), parallel = value.run === "with";
  const last = Math.max(...stages.filter(s => s <= value.at), 0);
  return (
    <fieldset className="full checks wide runs"><legend>{t("When it runs")}</legend>
      <label className="check"><input type="radio" name={name} checked={!parallel} onChange={() => onChange(last ? { run: "after", at: last } : { run: "first", at: 0 })} />{t("One after another (sequential)")}</label>
      <label className="check"><input type="radio" name={name} checked={parallel} disabled={!stages.length} onChange={() => onChange({ run: "with", at: stages.includes(value.at) ? value.at : stages[0] })} />{t("At the same time as another step (parallel)")}</label>
      {stages.length > 0 && <select className="full" aria-label={t("When it runs")} value={parallel ? value.at : value.run === "first" ? 0 : value.at}
        onChange={e => { const at = Number(e.target.value); onChange(parallel ? { run: "with", at } : at ? { run: "after", at } : { run: "first", at: 0 }); }}>
        {!parallel && <option value={0}>{t("First, before all other steps")}</option>}
        {stages.map(s => <option key={s} value={s}>{t(parallel ? "In parallel with" : "After")}: {namesAt(others, s, t)}</option>)}
      </select>}
    </fieldset>
  );
}

// Steps grouped by stage: those of one stage side by side, the stages one below the other.
export function StageList({ steps, children }) {
  const t = useT();
  return <ol className="stages">{stagesOf(steps).map(stage => {
    const own = steps.map((s, i) => [s, i]).filter(([s]) => Number(s.stage) === stage);
    return <li key={stage} className={`stage ${own.length > 1 ? "parallel" : ""}`}>
      <div className="stagehead"><b>{t("Stage")} {stage}</b> {own.length > 1 && <Pill tone="blue">{`${t("Parallel")}: ${own.length} ${t("steps at the same time")}`}</Pill>}</div>
      <ol className="steps">{own.map(([s, i]) => children(s, i))}</ol>
    </li>;
  })}</ol>;
}
