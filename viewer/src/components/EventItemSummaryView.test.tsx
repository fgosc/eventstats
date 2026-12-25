// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { calcEventItemExpected } from "../summaryUtils";
import type { ItemStats, Quest } from "../types";
import { EventItemSummaryView } from "./EventItemSummaryView";

afterEach(cleanup);

const stats = (itemName: string, totalDrops: number, totalRuns: number) =>
  ({ itemName, totalDrops, totalRuns }) as ItemStats;
const quest = (questId: string, level: string) => ({ questId, level }) as Quest;

const rowTexts = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => [...row.querySelectorAll("td")].slice(0, 5).map((td) => td.textContent));

describe("EventItemSummaryView", () => {
  test("倍率が混在する行だけ内訳を開閉できる", () => {
    render(
      <EventItemSummaryView
        questExpected={[
          {
            quest: quest("q70", "70"),
            data: calcEventItemExpected([
              stats("Wくつした(x3)", 1491, 150),
              stats("Wくつした(x4)", 150, 150),
            ]),
          },
          {
            quest: quest("q80", "80"),
            data: calcEventItemExpected([stats("Wくつした(x3)", 4859, 400)]),
          },
        ]}
      />,
    );

    // 混在するのは Lv.70 だけなので、ボタンは 1 つ
    const button = screen.getByRole("button");
    const lv80 = ["Lv.80", "4,859", "400", "12.15", "36.44"];
    expect(rowTexts()).toEqual([["Lv.70詳細▼", "1,641", "150", "10.94", "33.82"], lv80]);

    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(rowTexts()).toEqual([
      ["Lv.70詳細▲", "1,641", "150", "10.94", "33.82"],
      ["x3", "1,491", "150", "9.94", "29.82"],
      ["x4", "150", "150", "1.00", "4.00"],
      lv80,
    ]);

    fireEvent.click(button);
    expect(rowTexts()).toHaveLength(2);
  });
});
