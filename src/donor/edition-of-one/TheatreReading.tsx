import { useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  THEATRE_SCORES,
  actorReply,
  callActor,
  endingKey,
  initialStage,
  leaveActor,
} from "./theatreScore";
import type { PersonId } from "./edition";
import "./edition.css";
import "./theatre-reading.css";

export function TheatreReading({ person }: { person: PersonId }) {
  const score = THEATRE_SCORES[person];
  const [state, setState] = useState(initialStage);
  const [mode, setMode] = useState<"stage" | "end" | "book" | "score">("stage");
  const [light, setLight] = useState(true);
  const ready = useHydrated();
  const selected = score.actors.find((v) => v.id === state.selected);
  const end = endingKey(score, state);
  const reset = () => {
    setState(initialStage());
    setMode("stage");
    setLight(true);
  };
  return (
    <main
      className={`eoo-work eoo-theatre tr-work ${mode === "book" ? "eoo-book" : ""}`}
      lang="ru"
      data-person={person}
    >
      <header className="eoo-work-header">
        <span>Внутренний театр · вымышленный материал</span>
        <Link to="/donor/edition-of-one">В лабораторию</Link>
      </header>
      <div className="tr-body">
        <p className="eoo-small">Событие → частное издание</p>
        <h1>{mode === "book" ? score.afterwordTitle : score.title}</h1>
        <nav className="tr-nav" aria-label="Способы чтения">
          <button aria-pressed={mode === "stage"} onClick={() => setMode("stage")}>
            Театр
          </button>
          <button aria-pressed={mode === "book"} onClick={() => setMode("book")}>
            Послесловие
          </button>
          <button aria-pressed={mode === "score"} onClick={() => setMode("score")}>
            Партитура
          </button>
        </nav>
        {mode === "stage" && (
          <>
            <p className="tr-circumstance">{score.circumstance}</p>
            <section
              className="tr-scene"
              data-light={light ? "on" : "off"}
              aria-label="Предметное пространство"
            >
              <div className="tr-space" aria-hidden="true">
                <div className={`tr-object ${person === "marina" ? "tr-window" : "tr-table"}`} />
                <div className="tr-ring" />
                {state.departed.map((id) => (
                  <span className="tr-trace" key={id}>
                    {score.actors.find((v) => v.id === id)?.exit}
                  </span>
                ))}
              </div>
              <div className="tr-actors" role="group" aria-label="Присутствующие">
                {score.actors
                  .filter((v) => !state.departed.includes(v.id))
                  .map((v) => (
                    <button
                      key={v.id}
                      aria-pressed={state.selected === v.id}
                      onClick={() => setState((s) => callActor(s, v.id))}
                    >
                      {v.name}
                      <span>Вызвать на свет</span>
                    </button>
                  ))}
              </div>
              <div className="tr-reply" aria-live="polite" aria-atomic="true">
                <p className="eoo-small">
                  {selected?.name ||
                    (state.departed.length === score.actors.length ? "Все ушли" : "Пауза")}
                </p>
                <blockquote>{actorReply(score, state)}</blockquote>
                {selected && <button onClick={() => setState(leaveActor)}>Отпустить голос</button>}
              </div>
            </section>
            {state.departed.length > 0 && (
              <section className="tr-absences" aria-label="Следы ухода">
                {state.departed.map((id) => (
                  <p key={id}>{score.actors.find((v) => v.id === id)?.exit}</p>
                ))}
                <button onClick={() => setState((s) => ({ ...s, departed: [], selected: null }))}>
                  Вернуть присутствующих
                </button>
              </section>
            )}
            <div className="tr-actions">
              <button onClick={() => setLight((v) => !v)}>
                {light ? "Оставить только голоса" : "Вернуть свет"}
              </button>
              <button onClick={() => setMode("end")}>Закончить здесь</button>
            </div>
            <p className="tr-note">
              Можно выбрать любой порядок или никого не вызывать. Выбор меняет соседство реплик, не
              оценивает вас. При уходе последнего голос получает приоритет над предыдущей встречей.
            </p>
          </>
        )}
        {mode === "end" && (
          <section className="tr-ending" aria-label="Финал">
            <p className="eoo-small">После последней реплики</p>
            <blockquote>{score.endings[end]}</blockquote>
            <p>Разговор не обязан прийти к согласию.</p>
            <div className="tr-actions">
              <button onClick={() => setMode("book")}>Открыть книжное послесловие</button>
              <button onClick={() => setMode("stage")}>Вернуться на сцену</button>
            </div>
          </section>
        )}
        {mode === "book" && (
          <article className="tr-book" aria-label="Самостоятельное литературное послесловие">
            <p className="eoo-small">Камерная тетрадь · самостоятельный рассказ</p>
            <p className="tr-frontispiece">{score.finalImage}</p>
            <div className="tr-prose">
              {score.afterword.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <footer className="tr-colophon">
              <p>
                Авторский демонстрационный текст. Марина, Андрей, их обстоятельства и все персонажи
                вымышлены. Это не биография, диагностика или обещание внутреннего изменения. «Сказка
                для тебя» не использована и не заменена.
              </p>
              <p>
                Рассказ не собирается из ваших действий и читается независимо от театра. Путь на
                сцене живёт только в открытой странице; перезагрузка начинает его заново. Физическое
                издание не изготовлено.
              </p>
              <button onClick={() => setMode("stage")}>Вернуться на сцену</button>
            </footer>
          </article>
        )}
        {mode === "score" && (
          <article className="tr-score" aria-label="Драматургическая партитура">
            <p>
              Три предметных голоса. У каждого — своё бытовое желание, не психологическая роль. Все
              тексты написаны заранее. Приоритет реплики: последнее отсутствие → последний другой
              вызванный голос → первое появление. Повторный вызов не дублирует присутствие.
            </p>
            {score.actors.map((v) => (
              <section key={v.id}>
                <h2>{v.name}</h2>
                <p>
                  <strong>Хочет:</strong> {v.desire}
                </p>
                <h3>Первое появление</h3>
                <p>{v.entrance}</p>
                <h3>Связи между голосами</h3>
                {Object.entries(v.replies).map(([id, text]) => (
                  <p key={id}>
                    <strong>После «{score.actors.find((a) => a.id === id)?.name}»:</strong> {text}
                  </p>
                ))}
                <h3>Реакции на уход</h3>
                {Object.entries(v.absences).map(([id, text]) => (
                  <p key={id}>
                    <strong>Без «{score.actors.find((a) => a.id === id)?.name}»:</strong> {text}
                  </p>
                ))}
                <h3>След ухода</h3>
                <p>{v.exit}</p>
              </section>
            ))}
            <section>
              <h2>Четыре варианта финала</h2>
              {Object.entries(score.endings).map(([key, text]) => (
                <p key={key}>
                  <strong>
                    {
                      {
                        empty: "Все ушли",
                        partial: "Кто-то ушёл",
                        present: "Все присутствуют",
                        untouched: "Никого не позвали",
                      }[key]
                    }
                    :
                  </strong>{" "}
                  {text}
                </p>
              ))}
            </section>
          </article>
        )}
        <footer className="tr-bottom">
          <button onClick={reset}>Начать заново</button>
          <p>
            Только текст, структура и смысл. Без озвучки, сохранения данных и внешних запросов из
            театра.
          </p>
        </footer>
      </div>
      {ready && <span data-testid="theatre-reading-ready" />}
    </main>
  );
}
