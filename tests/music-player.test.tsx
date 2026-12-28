import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import {
  MusicPlayer,
  type MusicTrack,
} from "@/components/motion/music-player";

afterEach(cleanup);

function tracks(count: number, prefix = "t"): MusicTrack[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}${i}`,
    title: `Track ${prefix}${i}`,
    artist: "Artist",
    duration: 120,
  }));
}

function Harness({
  tracks: list,
  defaultShuffle = false,
  startIndex = 1,
}: {
  tracks: MusicTrack[];
  defaultShuffle?: boolean;
  startIndex?: number;
}) {
  const [index, setIndex] = useState(startIndex);
  return (
    <>
      <output data-testid="index">{index}</output>
      <MusicPlayer
        tracks={list}
        index={index}
        onIndexChange={setIndex}
        defaultShuffle={defaultShuffle}
      />
    </>
  );
}

function currentIndex(getByTestId: (id: string) => HTMLElement) {
  return Number(getByTestId("index").textContent);
}

describe("MusicPlayer track list changes", () => {
  test("Next stays inside the list after tracks shrink", () => {
    const five = tracks(5);
    const two = tracks(2, "n");
    const { getByLabelText, getByTestId, rerender } = render(
      <Harness tracks={five} startIndex={1} />,
    );

    rerender(<Harness tracks={two} startIndex={1} />);
    fireEvent.click(getByLabelText("Next track"));

    const next = currentIndex(getByTestId);
    expect(next).toBeGreaterThanOrEqual(0);
    expect(next).toBeLessThan(two.length);
  });

  test("Previous stays inside the list after tracks shrink", () => {
    const five = tracks(5);
    const two = tracks(2, "n");
    const { getByLabelText, getByTestId, rerender } = render(
      <Harness tracks={five} startIndex={0} />,
    );

    rerender(<Harness tracks={two} startIndex={0} />);
    fireEvent.click(getByLabelText("Previous track"));

    const prev = currentIndex(getByTestId);
    expect(prev).toBeGreaterThanOrEqual(0);
    expect(prev).toBeLessThan(two.length);
  });

  test("Next and Previous stay inside the list after tracks shrink with shuffle on", () => {
    const five = tracks(5);
    const two = tracks(2, "n");
    const { getByLabelText, getByTestId, rerender } = render(
      <Harness tracks={five} startIndex={1} defaultShuffle />,
    );

    rerender(<Harness tracks={two} startIndex={1} defaultShuffle />);
    fireEvent.click(getByLabelText("Next track"));

    const afterNext = currentIndex(getByTestId);
    expect(afterNext).toBeGreaterThanOrEqual(0);
    expect(afterNext).toBeLessThan(two.length);

    fireEvent.click(getByLabelText("Previous track"));

    const afterPrev = currentIndex(getByTestId);
    expect(afterPrev).toBeGreaterThanOrEqual(0);
    expect(afterPrev).toBeLessThan(two.length);
  });

  test("an initially empty shuffled queue renders nothing", () => {
    const { container } = render(
      <MusicPlayer tracks={[]} defaultShuffle defaultQueueOpen />,
    );
    expect(container.firstChild).toBeNull();
  });

  test("an open shuffled queue survives emptying and refilling the list", () => {
    const { container, getAllByRole, getByLabelText, rerender } = render(
      <MusicPlayer tracks={tracks(3)} defaultShuffle defaultQueueOpen />,
    );
    expect(getAllByRole("listitem")).toHaveLength(3);
    rerender(<MusicPlayer tracks={[]} defaultShuffle defaultQueueOpen />);
    expect(container.firstChild).toBeNull();
    rerender(<MusicPlayer tracks={tracks(2, "new")} defaultShuffle defaultQueueOpen />);
    expect(getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(getByLabelText("Next track"));
    expect(getAllByRole("listitem")).toHaveLength(2);
  });

  test("open queue survives a shrink without reading a missing track", () => {
    const five = tracks(5);
    const two = tracks(2, "n");
    const { getByRole, getAllByRole, queryByText, rerender } = render(
      <MusicPlayer tracks={five} defaultQueueOpen />,
    );

    expect(getByRole("heading", { name: "Up next" })).toBeTruthy();
    expect(getAllByRole("listitem")).toHaveLength(five.length);

    rerender(<MusicPlayer tracks={two} defaultQueueOpen />);

    expect(getByRole("heading", { name: "Up next" })).toBeTruthy();
    expect(getAllByRole("listitem")).toHaveLength(two.length);
    expect(queryByText("Track t4")).toBeNull();
  });
});
