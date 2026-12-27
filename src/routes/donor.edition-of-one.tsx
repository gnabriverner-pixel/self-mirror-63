import { createFileRoute, Link } from "@tanstack/react-router";
import { useHydrated } from "@tanstack/react-router";
import { ArtifactViewport } from "@/donor/gallery/ArtifactViewport";
import { EditionWork } from "@/donor/edition-of-one/EditionWork";
import { TheatreReading } from "@/donor/edition-of-one/TheatreReading";
import {
  DIRECTIONS,
  DIRECTION_NAMES,
  EDITIONS,
  STAGES,
  normalizeEditionSearch,
  workHref,
  type PersonId,
} from "@/donor/edition-of-one/edition";
import "@/donor/gallery/gallery.css";

const keys = [
  "direction",
  "person",
  "step",
  "view",
  "both",
  "structure",
  "motion",
  "width",
  "nameless",
  "overview",
  "cycle",
] as const;
function validateSearch(raw: Record<string, unknown>) {
  const result: Partial<Record<(typeof keys)[number], string>> = {};
  for (const key of keys)
    if (typeof raw[key] === "string" || typeof raw[key] === "number")
      result[key] = String(raw[key]);
  return result;
}
export const Route = createFileRoute("/donor/edition-of-one")({
  validateSearch,
  head: () => ({
    meta: [
      { title: "Тираж одного экземпляра — художественная лаборатория" },
      {
        name: "description",
        content:
          "Три самостоятельных прочтения персонального произведения: Гипсотека, Авторская книга и Внутренний театр.",
      },
      { property: "og:title", content: "Тираж одного экземпляра" },
      {
        property: "og:description",
        content:
          "Шесть камерных произведений на вымышленном материале. Авторская художественная лаборатория.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditionPage,
});

function EditionPage() {
  const raw = Route.useSearch();
  const state = normalizeEditionSearch(raw);
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const change = (patch: Partial<typeof raw>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }), resetScroll: false });
  if (state.view === "work" && raw.cycle === "after")
    return <TheatreReading key={state.person} person={state.person} />;
  if (state.view === "work")
    return (
      <EditionWork
        direction={state.direction}
        person={state.person}
        step={state.step}
        structure={state.structure}
        motion={state.motion}
        nameless={state.nameless}
        onStep={(step) => {
          void navigate({ search: (prev) => ({ ...prev, step: String(step) }), resetScroll: true });
        }}
      />
    );
  const persons: PersonId[] = state.both ? ["marina", "andrey"] : [state.person];
  const overview = raw.overview === "yes";
  return (
    <main className="eoo-lab" lang="ru">
      <header className="eoo-lab-header">
        <div>
          <span className="eoo-lab-kicker">Авторская художественная лаборатория · DEMO</span>
          <h1>
            Тираж одного
            <br />
            экземпляра
          </h1>
          <p>
            Одна пластическая основа. Две истории. Три способа оставить их рядом.
            <br />
            Первое впечатление оценивайте в самостоятельном зрительском режиме.
          </p>
        </div>
        <Link to="/donor/artifacts">К галерее артефактов ↗</Link>
      </header>
      <section className="eoo-lab-controls" aria-label="Исследовательский режим">
        <div className="eoo-control-group">
          <span className="eoo-control-label">Художественная форма</span>
          <div className="eoo-control-set" role="group" aria-label="Направление">
            {DIRECTIONS.map((d) => (
              <button
                key={d}
                aria-pressed={state.direction === d}
                onClick={() => change({ direction: d, overview: "no" })}
              >
                {DIRECTION_NAMES[d]}
              </button>
            ))}
          </div>
        </div>
        <div className="eoo-control-group">
          <span className="eoo-control-label">Экземпляр</span>
          <div className="eoo-control-set" role="group" aria-label="Экземпляр">
            <button
              aria-pressed={!state.both && state.person === "marina"}
              onClick={() => change({ person: "marina", both: "no" })}
            >
              Марина
            </button>
            <button
              aria-pressed={!state.both && state.person === "andrey"}
              onClick={() => change({ person: "andrey", both: "no" })}
            >
              Андрей
            </button>
            <button aria-pressed={state.both} onClick={() => change({ both: "yes" })}>
              Оба рядом
            </button>
          </div>
        </div>
        <div className="eoo-control-group">
          <label className="eoo-control-label" htmlFor="edition-stage">
            Смысловой этап
          </label>
          <select
            id="edition-stage"
            value={state.step}
            onChange={(e) => change({ step: e.target.value })}
          >
            {STAGES.map((s, i) => (
              <option key={s} value={i}>
                {i + 1}. {s}
              </option>
            ))}
          </select>
        </div>
        <div className="eoo-control-group">
          <label className="eoo-control-label" htmlFor="edition-width">
            Ширина документа
          </label>
          <select
            id="edition-width"
            value={state.width}
            onChange={(e) => change({ width: e.target.value })}
          >
            <option value="390">390 · телефон</option>
            <option value="768">768 · планшет</option>
            <option value="1280">1280 · компьютер</option>
          </select>
        </div>
      </section>
      <div className="eoo-lab-state">
        <div className="eoo-control-set" role="group" aria-label="Движение">
          <button
            aria-pressed={state.motion === "still"}
            onClick={() => change({ motion: "still" })}
          >
            Покой
          </button>
          <button
            aria-pressed={state.motion === "reveal"}
            onClick={() => change({ motion: "reveal" })}
          >
            Раскрытие
          </button>
        </div>
        <label>
          <input
            type="checkbox"
            checked={state.structure}
            onChange={(e) =>
              change({
                structure: e.target.checked ? "only" : "personal",
                step: e.target.checked ? "2" : String(state.step),
              })
            }
          />
          Только общая структура
        </label>
        <label>
          <input
            type="checkbox"
            checked={state.nameless}
            onChange={(e) => change({ nameless: e.target.checked ? "yes" : "no" })}
          />
          Скрыть имена
        </label>
        <label>
          <input
            type="checkbox"
            checked={overview}
            onChange={(e) => change({ overview: e.target.checked ? "yes" : "no", both: "no" })}
          />
          Три направления на одном этапе
        </label>
      </div>
      <div className={`eoo-comparison ${!state.both && !overview ? "eoo-single" : ""}`}>
        {(overview
          ? DIRECTIONS.map((direction) => ({ direction, person: state.person }))
          : persons.map((person) => ({ person, direction: state.direction }))
        ).map(({ direction, person }) => (
          <section
            className="eoo-preview"
            key={`${direction}-${person}`}
            aria-label={`${DIRECTION_NAMES[direction]} · ${person}`}
          >
            <header className="eoo-preview-heading">
              <div>
                <span className="eoo-lab-kicker">{DIRECTION_NAMES[direction]}</span>
                <h2>
                  {state.nameless
                    ? person === "marina"
                      ? "Экземпляр I"
                      : "Экземпляр II"
                    : EDITIONS[person].name}
                </h2>
              </div>
              <Link
                to="/donor/edition-of-one"
                search={{ view: "work", direction, person, step: "0" }}
                target="_blank"
                rel="noopener"
              >
                Зрительский режим ↗
              </Link>
            </header>
            <div className="eoo-preview-surface">
              <ArtifactViewport
                width={state.width}
                src={workHref(
                  direction,
                  person,
                  state.step,
                  state.structure,
                  state.motion,
                  state.nameless,
                )}
                title={`${DIRECTION_NAMES[direction]} — ${EDITIONS[person].name}`}
              />
            </div>
          </section>
        ))}
      </div>
      <section className="eoo-research" aria-label="Основание художественных различий">
        <div>
          <h2>Что изменил личный материал?</h2>
          <p>
            У обоих вымышленных людей одна условная дата — 14.06.1988 — и одна назначенная вручную
            пятёрка: <strong>6 / 8 / 5 / 1 / 9</strong>. Она не рассчитана из даты. Рельеф не
            меняется. Меняется постановка: свет, предмет, поле страницы, пауза.
          </p>
          {persons.map((id) => (
            <div key={id}>
              <h3>
                {state.nameless
                  ? id === "marina"
                    ? "Экземпляр I"
                    : "Экземпляр II"
                  : EDITIONS[id].name}
              </h3>
              <ol>
                {EDITIONS[id].score.map((s) => (
                  <li key={s.evidence}>
                    <strong>{s.evidence}</strong>
                    <br />→ {s.decision}
                    <br />→ {s.consequence}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div>
          <h2>Тест взаимозаменяемости</h2>
          <p>
            Включите «Скрыть имена». У первого произведения остаются подгиб, шайба и возвращённый
            стул; у второго — четыре миллиметра, гвоздь и неровный пол.
          </p>
          <p>
            Если перенести рассказ о занавеске в мастерскую, короткая ножка и наклон пола останутся
            без причины. Если перенести рассказ о мастерской к окну, железное кольцо перестанет
            выполнять свою маленькую работу. Это конкретные связи, а не смена имени и оттенка.
          </p>
          <p>
            «Только общая структура» показывает одинаковый рельеф без постановки. Различие вокруг
            него — ручная авторская режиссура двух примеров, не автоматическое понимание текста.
          </p>
          <h2>Не всё должно совпасть</h2>
          <p>
            Противоречие не устраняется: возвращённый стул можно оставить, железо — забрать.
            Короткая ножка может оказаться точной, а собственный карандаш — неудобным.
          </p>
        </div>
      </section>
      <section aria-labelledby="edition-six">
        <h2>Внутренний театр · после последней реплики</h2>
        <p>
          Две предметные партитуры, четыре возможных финала и самостоятельные литературные
          послесловия. Только вымышленный материал; без озвучки.
        </p>
        <div className="eoo-entry-links">
          {(["marina", "andrey"] as const).map((person) => (
            <Link
              key={person}
              to="/donor/edition-of-one"
              search={{ view: "work", direction: "theatre", person, cycle: "after" }}
            >
              {EDITIONS[person].title} · театр и послесловие ↗
            </Link>
          ))}
        </div>
        <h2 id="edition-six">Шесть самостоятельных произведений</h2>
        <div className="eoo-entry-links">
          {DIRECTIONS.map((direction) => (
            <div key={direction}>
              <h3>{DIRECTION_NAMES[direction]}</h3>
              {(["marina", "andrey"] as const).map((person) => (
                <Link
                  key={person}
                  to="/donor/edition-of-one"
                  search={{ view: "work", direction, person }}
                  target="_blank"
                  rel="noopener"
                >
                  {EDITIONS[person].name} · {EDITIONS[person].title} ↗
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>
      <p className="eoo-lab-footnote">
        Все имена, воспоминания и тексты вымышлены. Здесь нет расчёта по дате, заказов, AI-генерации
        или сохранения ваших данных.
        <br />
        «Сказка для тебя» не использована и не заменена. Книга и физический объект — художественные
        макеты, не изготовленные товары.
        <br />
        Встроенный документ имеет высоту 900 px и может прокручиваться внутри. Для оценки телефона
        открывайте прямую ссылку на настоящем размере экрана.
      </p>
      {hydrated && <span data-testid="edition-lab-ready" />}
    </main>
  );
}
