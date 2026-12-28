import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { StrictMode, useState } from "react";
import {
  CookieConsent,
  type CookiePreferences,
} from "@/components/motion/cookie-consent";

const STORAGE_KEY = "karaui-cookie-consent-test";

const STORED: CookiePreferences = {
  necessary: true,
  analytics: true,
  marketing: false,
};

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(STORAGE_KEY);
});

describe("CookieConsent stored choice", () => {
  test("reports a saved choice once on mount", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(STORED));
    const onConsentChange = mock((_preferences: CookiePreferences) => {});

    const { queryByRole } = render(
      <CookieConsent
        contained
        delay={0}
        storageKey={STORAGE_KEY}
        onConsentChange={onConsentChange}
      />,
    );

    await Promise.resolve();

    expect(onConsentChange).toHaveBeenCalledTimes(1);
    expect(onConsentChange).toHaveBeenCalledWith(STORED);
    expect(queryByRole("heading", { name: "We use cookies" })).toBeNull();
  });

  test("does not duplicate the stored report under Strict Mode", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(STORED));
    const onConsentChange = mock((_preferences: CookiePreferences) => {});

    render(
      <StrictMode>
        <CookieConsent
          contained
          delay={0}
          storageKey={STORAGE_KEY}
          onConsentChange={onConsentChange}
        />
      </StrictMode>,
    );

    await Promise.resolve();

    expect(onConsentChange).toHaveBeenCalledTimes(1);
    expect(onConsentChange).toHaveBeenCalledWith(STORED);
  });

  test("does not re-fire the stored report on unrelated re-renders", async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(STORED));
    const calls: CookiePreferences[] = [];

    function Harness({ label }: { label: string }) {
      return (
        <>
          <span>{label}</span>
          <CookieConsent
            contained
            delay={0}
            storageKey={STORAGE_KEY}
            onConsentChange={(preferences) => {
              calls.push(preferences);
            }}
          />
        </>
      );
    }

    const { rerender } = render(<Harness label="first" />);
    await Promise.resolve();
    rerender(<Harness label="second" />);
    await Promise.resolve();

    expect(calls).toEqual([STORED]);
  });

  test("still reports a new visitor decision", async () => {
    const onConsentChange = mock((_preferences: CookiePreferences) => {});

    function Harness() {
      const [choice, setChoice] = useState<CookiePreferences | null>(null);
      return (
        <>
          <CookieConsent
            contained
            delay={0}
            storageKey={STORAGE_KEY}
            onConsentChange={(preferences) => {
              onConsentChange(preferences);
              setChoice(preferences);
            }}
          />
          {choice ? <p>saved</p> : null}
        </>
      );
    }

    const { findByRole, findByText } = render(<Harness />);
    fireEvent.click(await findByRole("button", { name: "Accept all" }));

    expect(onConsentChange).toHaveBeenCalledTimes(1);
    expect(onConsentChange).toHaveBeenCalledWith({
      necessary: true,
      analytics: true,
      marketing: true,
    });
    expect(await findByText("saved")).toBeTruthy();
  });
});
