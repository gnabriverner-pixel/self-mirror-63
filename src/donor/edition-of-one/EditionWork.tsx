import { useEffect, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { PersonalRelief } from "../personal-relief";
import {
  EDITIONS,
  STRUCTURE,
  STAGES,
  type Direction,
  type PersonId,
  type Edition,
} from "./edition";
import "./edition.css";

/** Narrative motifs are manually authored from the two stories, never inferred from user data. */
function StoryObject({ edition, bare = false }: { edition: Edition; bare?: boolean }) {
  return (
    <div
      className="eoo-story-object"
      role="img"
      aria-label={bare ? "Пять одинаковых пластических форм" : edition.object}
    >
      {!bare &&
        (edition.id === "marina" ? (
          <svg viewBox="0 0 600 600" aria-hidden="true">
            <path className="eoo-window-line" d="M115 500V100H430V500M270 100V500M115 270H430" />
            <path
              className="eoo-cloth"
              d="M310 95Q440 180 365 310Q335 400 510 490L440 520Q280 430 290 335Q365 200 245 95Z"
            />
            <path className="eoo-thread" d="M440 510Q335 440 300 340" />
            <ellipse className="eoo-washer" cx="192" cy="503" rx="24" ry="8" />
            <ellipse className="eoo-window-line" cx="192" cy="503" rx="10" ry="3" />
            <path className="eoo-window-line" d="M88 513H440M91 520H430" />
          </svg>
        ) : (
          <svg viewBox="0 0 600 600" aria-hidden="true">
            <path className="eoo-light-cone" d="M320 110L80 520H510Z" />
            <path className="eoo-lamp" d="M280 140L320 95L380 135Z" />
            <path
              className="eoo-window-line"
              d="M320 95L410 65V320M95 370L470 365M115 380L125 530M453 375L450 520"
            />
            <path
              className="eoo-chair"
              d="M210 405L207 240L330 230L336 390M214 315L328 305M208 405L332 390M216 410L214 512M328 397L336 500"
            />
            <path className="eoo-floor" d="M100 530L510 488" />
            <path className="eoo-pencil" d="M380 365L408 353" />
          </svg>
        ))}
      {bare && (
        <div className="eoo-bare-relief">
          <PersonalRelief
            positions={STRUCTURE}
            motion="reduced"
            reveal="instant"
            summary="Общая лабораторная основа: 6, 8, 5, 1, 9"
          />
        </div>
      )}
    </div>
  );
}

function Cover({
  edition,
  direction,
  nameless,
}: {
  edition: Edition;
  direction: Direction;
  nameless: boolean;
}) {
  return (
    <div className={`eoo-cover eoo-cover-${direction}`}>
      <span className="eoo-cover-top">
        {direction === "theatre" ? "Камерное произведение" : "Тираж одного экземпляра"}
      </span>
      <div className="eoo-cover-inscription">
        <span className="eoo-cover-mark" aria-hidden="true">
          {edition.id === "marina" ? "○" : "┐"}
        </span>
        <h2>{edition.title}</h2>
        <p>{edition.subtitle}</p>
      </div>
      <span className="eoo-cover-bottom">
        {nameless ? "Частное издание" : `Для ${edition.id === "marina" ? "Марины" : "Андрея"}`}
      </span>
    </div>
  );
}

function Theatre({ edition }: { edition: Edition }) {
  const [voice, setVoice] = useState<string | null>(null);
  const [departed, setDeparted] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [light, setLight] = useState(true);
  const selected = edition.voices.find((v) => v.id === voice);
  const absent = edition.voices.filter((v) => departed.includes(v.id));
  return (
    <section
      className="eoo-theatre-space"
      data-light={light ? "on" : "off"}
      aria-label="Сцена предметных голосов"
    >
      <div className="eoo-theatre-objects">
        <StoryObject edition={edition} />
        <div className="eoo-actors">
          {edition.voices
            .filter((v) => !departed.includes(v.id))
            .map((v, i) => (
              <button
                key={v.id}
                className={`eoo-actor eoo-actor-${i}`}
                aria-pressed={voice === v.id}
                onClick={() => {
                  setVoice(v.id);
                  setAll(false);
                }}
              >
                {v.name}
                <span>{voice === v.id ? "на свету" : "вызвать на свет"}</span>
              </button>
            ))}
        </div>
      </div>
      <div className="eoo-stage-reply" aria-live="polite">
        {all ? (
          <div className="eoo-all-voices">
            {edition.voices.map((v) => (
              <div key={v.id}>
                <h3>{v.name}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        ) : selected ? (
          <>
            <p className="eoo-small">{selected.name}</p>
            <blockquote>{selected.text}</blockquote>
            <button
              className="eoo-text-button"
              onClick={() => {
                setDeparted((prev) => [...new Set([...prev, selected.id])]);
                setVoice(null);
              }}
            >
              Отпустить голос <X size={14} aria-hidden="true" />
            </button>
          </>
        ) : (
          <p className="eoo-stage-silence">
            {departed.length === 3
              ? "Все ушли. Предметы остались."
              : "Можно позвать того, кто ещё здесь. Или оставить сцену пустой."}
          </p>
        )}
      </div>
      {absent.length > 0 && (
        <div className="eoo-absence">
          {absent.map((v) => (
            <p key={v.id}>{v.exit}</p>
          ))}
        </div>
      )}
      <div className="eoo-theatre-controls">
        <button onClick={() => setLight((v) => !v)} aria-pressed={!light}>
          {light ? "Оставить только голоса" : "Вернуть свет"}
        </button>
        <button
          onClick={() => {
            setAll((v) => !v);
            setVoice(null);
          }}
        >
          {all ? "Вернуться на сцену" : "Услышать всех"}
        </button>
        {departed.length > 0 && (
          <button
            onClick={() => {
              setDeparted([]);
              setVoice(null);
              setAll(false);
            }}
          >
            Вернуть присутствующих
          </button>
        )}
      </div>
    </section>
  );
}

export function EditionWork({
  direction,
  person,
  step,
  structure = false,
  motion = "still",
  nameless = false,
  onStep,
}: {
  direction: Direction;
  person: PersonId;
  step: number;
  structure?: boolean;
  motion?: "still" | "reveal";
  nameless?: boolean;
  onStep: (step: number) => void;
}) {
  const edition = EDITIONS[person];
  const ready = useHydrated();
  const [method, setMethod] = useState(false);
  useEffect(() => setMethod(false), [step]);
  const stageTitles =
    direction === "theatre"
      ? [
          "Пролог",
          "Программка",
          "Форма в свете",
          "Случилось однажды",
          "Кто ещё здесь",
          "Собственный голос",
          "После последней реплики",
          "Оставить рядом",
        ]
      : direction === "book"
        ? [
            "До первой страницы",
            "Титул",
            "Фронтиспис",
            "Рассказ",
            "На соседней странице",
            "От руки",
            "Закрывая книгу",
            "Оставить рядом",
          ]
        : [
            "До первого слова",
            "Папка",
            "Предмет",
            "Лист рассказа",
            "Соседство",
            "Своими словами",
            "Целое",
            "Оставить рядом",
          ];
  const relief = (
    <PersonalRelief
      positions={STRUCTURE}
      motion={motion === "reveal" ? "auto" : "reduced"}
      reveal={motion === "reveal" ? "staged" : "instant"}
      revealKey={`${person}-${step}`}
      summary="Пять условных пластических форм. Художественная лабораторная основа, не расчёт по дате."
    />
  );
  return (
    <main
      lang="ru"
      className={`eoo-work eoo-${direction}`}
      data-person={structure ? "shared" : person}
      data-motion={motion}
      data-step={step}
    >
      <header className="eoo-work-header">
        <span>Тираж одного экземпляра</span>
        <span>{nameless ? "Частная коллекция" : edition.name}</span>
      </header>
      <article className="eoo-work-body" key={`${step}-${person}-${direction}`}>
        <div className="eoo-chapter">
          <span>{String(step + 1).padStart(2, "0")}</span>
          <span>{stageTitles[step]}</span>
        </div>
        {step === 0 && (
          <section className="eoo-first">
            <div className="eoo-first-art">
              {direction === "book" && !structure ? (
                <Cover edition={edition} direction={direction} nameless={nameless} />
              ) : (
                <StoryObject edition={edition} bare={structure} />
              )}
              <span className="eoo-art-coordinate" aria-hidden="true">
                {structure
                  ? "6 / 8 / 5 / 1 / 9"
                  : edition.id === "marina"
                    ? "воздух / железо / ткань"
                    : "дерево / четыре миллиметра / свет"}
              </span>
            </div>
            <div className="eoo-first-text">
              <p className="eoo-small">
                {structure ? "Общая пластическая основа" : edition.subtitle}
              </p>
              <h1>{structure ? "Пять форм. Одна основа." : edition.title}</h1>
              {!structure && <p className="eoo-opening">{edition.opening}</p>}
              <button className="eoo-enter" onClick={() => onStep(1)}>
                {direction === "theatre"
                  ? "Войти в пространство"
                  : direction === "book"
                    ? "Открыть книгу"
                    : "Приблизиться"}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}
        {step === 1 && (
          <section className="eoo-cover-scene">
            <Cover edition={edition} direction={direction} nameless={nameless} />
            <p className="eoo-side-note">
              {direction === "theatre"
                ? "Предметы не знают, что рассказ окончен."
                : direction === "book"
                  ? "Одна история. Не всё о человеке."
                  : "Лист, который можно вынуть из папки."}
            </p>
          </section>
        )}
        {step === 2 && (
          <section className="eoo-object-scene">
            <div className="eoo-relief-frame">{relief}</div>
            <div className="eoo-object-label">
              <h1>{structure ? "Общая основа" : edition.object}</h1>
              <p>
                {structure
                  ? "6 / 8 / 5 / 1 / 9"
                  : edition.id === "marina"
                    ? "Ткань удерживает след. Железо лежит отдельно."
                    : "Опора стоит прямо. Пол — нет."}
              </p>
            </div>
            {!structure && (
              <div className="eoo-object-trace" aria-hidden="true">
                <StoryObject edition={edition} />
              </div>
            )}
          </section>
        )}
        {step === 3 && (
          <section className="eoo-literature">
            <div className="eoo-literature-heading">
              <p className="eoo-small">{edition.subtitle}</p>
              <h1>{edition.title}</h1>
              <span className="eoo-folio">I — V</span>
            </div>
            <div className="eoo-paragraphs">
              {edition.paragraphs.map((p, i) => (
                <p key={i}>
                  <span className="eoo-paragraph-number" aria-hidden="true">
                    {i + 1}
                  </span>
                  {p}
                </p>
              ))}
            </div>
          </section>
        )}
        {step === 4 &&
          (direction === "theatre" ? (
            <>
              <h1 className="eoo-scene-heading">Кто ещё здесь</h1>
              <Theatre key={person} edition={edition} />
              <section className="eoo-theatre-counterpart" aria-label="Форма и обстоятельство">
                <div>{relief}</div>
                <p>
                  {edition.id === "marina"
                    ? "Кольцо держало ткань. Теперь они не вместе."
                    : "Ось стоит прямо. Её место — на неровном полу."}
                  <br />
                  Пять форм остаются рядом с историей. Они не объясняют её вместо вас.
                </p>
              </section>
            </>
          ) : (
            <section className="eoo-meeting">
              <div className="eoo-meeting-image">
                <StoryObject edition={edition} bare={structure} />
                <p>{edition.paragraphs[0]}</p>
              </div>
              <div className="eoo-meeting-form">
                {relief}
                <div className="eoo-meeting-caption">
                  <h1>
                    {edition.id === "marina"
                      ? "То, что держит. То, что движется."
                      : "То, что измерено. То, что стоит."}
                  </h1>
                  <p>
                    {edition.id === "marina"
                      ? "На одном листе — разомкнутое кольцо. На другом — вес, который когда-то удерживал ткань."
                      : "На одном листе — ось. На другом — пол, для которого эта ось сделана."}
                  </p>
                </div>
              </div>
            </section>
          ))}
        {step === 5 && (
          <section className="eoo-personal-line">
            <span className="eoo-small">Собственный голос</span>
            <blockquote>«{edition.phrase}»</blockquote>
            <span className="eoo-signature">{nameless ? "Из личной записи" : edition.name}</span>
            <div className="eoo-line-object">
              <StoryObject edition={edition} bare={structure} />
            </div>
          </section>
        )}
        {step === 6 && (
          <section className="eoo-final">
            <div className="eoo-final-ensemble">
              <div className="eoo-final-cover">
                <Cover edition={edition} direction={direction} nameless={nameless} />
              </div>
              <div className="eoo-final-sheet">
                <p className="eoo-small">Лист-вкладыш</p>
                {relief}
                <p>{edition.phrase}</p>
              </div>
            </div>
            {!structure && (
              <div className="eoo-final-presence">
                <StoryObject edition={edition} />
                <p>
                  {direction === "theatre"
                    ? "Сцена пуста. Можно вернуться."
                    : direction === "book"
                      ? "Между страницами остался предмет."
                      : "Предмет и лист. Ни один не переводит другой."}
                </p>
              </div>
            )}
            <div className="eoo-colophon">
              <h1>{edition.title}</h1>
              <p>{edition.colophon}</p>
              <small>
                Авторский демонстрационный текст · вымышленный материал.
                <br />
                Макет произведения. Физическое издание не изготовлено.
              </small>
            </div>
          </section>
        )}
        {step === 7 && (
          <section className="eoo-keep">
            <span className="eoo-small">Не всё должно остаться на экране</span>
            <h1>
              Некоторые истории
              <br />
              хочется оставить рядом.
            </h1>
            <p>
              Так могло бы выглядеть ваше личное издание: собственный материал, авторская работа,
              согласованный образ.
            </p>
            <button
              className="eoo-enter"
              onClick={() => setMethod((v) => !v)}
              aria-expanded={method}
            >
              Как создаётся такое издание <ArrowRight size={18} aria-hidden="true" />
            </button>
            {method && (
              <div className="eoo-method">
                <ol>
                  <li>Ваши образы, воспоминания и слова.</li>
                  <li>Авторская литературная и художественная работа.</li>
                  <li>Ваше согласование. Право не согласиться.</li>
                  <li>Подготовка законченного произведения.</li>
                </ol>
                <p>
                  Это концепция процесса, а не доступная услуга. Заказ, оплата и доставка не
                  подключены.
                </p>
              </div>
            )}
            <small>Концепция предложения · заказ недоступен</small>
          </section>
        )}
      </article>
      <footer className="eoo-work-footer">
        {step > 0 ? (
          <button onClick={() => onStep(step - 1)} aria-label="Предыдущая часть">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Назад</span>
          </button>
        ) : (
          <span className="eoo-small">Одно частное произведение</span>
        )}
        <nav aria-label="Части произведения" className="eoo-page-dots">
          {STAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => onStep(i)}
              aria-label={`Часть ${i + 1}: ${stageTitles[i]}`}
              aria-current={step === i ? "step" : undefined}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </nav>
        {step < 7 ? (
          <button onClick={() => onStep(step + 1)} aria-label="Следующая часть">
            <span>Далее</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button onClick={() => onStep(0)}>Сначала</button>
        )}
      </footer>
      {ready && <span className="eoo-ready" data-testid="edition-ready" aria-hidden="true" />}
    </main>
  );
}
