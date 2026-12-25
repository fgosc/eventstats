import { Fragment } from "react";
import { MAX_EVENT_BONUS } from "../constants";
import { useToggleSet } from "../hooks/useToggleSet";
import type { EventItemBreakdown, EventItemExpected } from "../summaryUtils";
import type { Quest } from "../types";
import { tableStyle, tdStyle, tdStyleRight, thStyle } from "./tableUtils";

export interface QuestExpected {
  quest: Quest;
  data: EventItemExpected[];
}

interface Props {
  questExpected: QuestExpected[];
}

const thStyleNarrow: React.CSSProperties = {
  ...thStyle,
  width: "4em",
};

const thStyleQuest: React.CSSProperties = {
  ...thStyle,
  width: "5em",
};

const h4Style: React.CSSProperties = {
  marginBottom: "0.6rem",
};

const toggleBtnStyle: React.CSSProperties = {
  marginLeft: "0.5em",
  padding: "1px 8px",
  border: "1px solid #ccc",
  borderRadius: "999px",
  background: "#f5f5f5",
  color: "inherit",
  cursor: "pointer",
  fontSize: "0.75em",
};

const breakdownRowStyle: React.CSSProperties = {
  background: "#fafafa",
  color: "#555",
};

const bonusRange = Array.from({ length: MAX_EVENT_BONUS + 1 }, (_, i) => i);

/** 合計枠数以降のセル。合算行と倍率別の内訳行で共用する */
function ExpectedCells({ item }: { item: EventItemExpected | EventItemBreakdown }) {
  return (
    <>
      <td style={tdStyleRight}>{item.totalSlots.toLocaleString()}</td>
      <td style={tdStyleRight}>{item.totalRuns.toLocaleString()}</td>
      <td style={tdStyleRight}>{item.slots.toFixed(2)}</td>
      {bonusRange.map((n) => (
        <td key={n} style={tdStyleRight}>
          {(item.base + item.slots * n).toFixed(2)}
        </td>
      ))}
    </>
  );
}

export function EventItemSummaryView({ questExpected }: Props) {
  const { set: expanded, toggle: toggleExpanded } = useToggleSet();

  if (questExpected.length === 0) return <p>データなし</p>;

  // 全クエストからベース名をユニーク化・ソート
  const baseNames = [
    ...new Set(questExpected.flatMap((qe) => qe.data.map((d) => d.baseName))),
  ].sort((a, b) => a.localeCompare(b));

  if (baseNames.length === 0) return <p>データなし</p>;

  return (
    <>
      {baseNames.map((baseName) => (
        <div key={baseName}>
          <h4 style={h4Style}>{baseName}</h4>
          <div style={{ overflowX: "auto" }}>
            <table style={{ ...tableStyle, whiteSpace: "nowrap" }}>
              <thead>
                <tr>
                  <th style={thStyleQuest}>クエスト</th>
                  <th style={thStyleNarrow}>合計枠数</th>
                  <th style={thStyleNarrow}>周回数</th>
                  <th style={thStyleNarrow}>枠数/周</th>
                  {bonusRange.map((n) => (
                    <th key={n} style={thStyleNarrow}>
                      +{n}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {questExpected.map(({ quest, data }) => {
                  const item = data.find((d) => d.baseName === baseName);
                  // 複数の倍率が混在するときだけ、倍率別の内訳を開閉できるようにする
                  const breakdown = item && item.breakdown.length > 1 ? item.breakdown : [];
                  const toggleKey = `${quest.questId}:${baseName}`;
                  const isExpanded = expanded.has(toggleKey);
                  return (
                    <Fragment key={quest.questId}>
                      <tr>
                        <td style={tdStyle}>
                          Lv.{quest.level}
                          {breakdown.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleExpanded(toggleKey)}
                              aria-expanded={isExpanded}
                              style={toggleBtnStyle}
                            >
                              詳細{isExpanded ? "▲" : "▼"}
                            </button>
                          )}
                        </td>
                        {item ? (
                          <ExpectedCells item={item} />
                        ) : (
                          // クエスト列は直前の <td> で描画済み。残り列は 合計枠数(1) + 周回数(1) + 枠数(1) + ボーナス列
                          <td style={tdStyleRight} colSpan={bonusRange.length + 3}>
                            -
                          </td>
                        )}
                      </tr>
                      {isExpanded &&
                        breakdown.map((b) => (
                          <tr key={b.multiplier} style={breakdownRowStyle}>
                            <td style={{ ...tdStyle, paddingLeft: "2em" }}>x{b.multiplier}</td>
                            <ExpectedCells item={b} />
                          </tr>
                        ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </>
  );
}
