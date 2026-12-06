import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  jest.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

async function answer(name, next = "Next question") {
  await userEvent.click(screen.getByRole("radio", { name }));
  await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
  await userEvent.click(screen.getByRole("button", { name: next }));
}

test("shows one roster question at a time and resumes where the learner stopped", async () => {
  const app = render(<App />);
  await userEvent.click(screen.getByRole("link", { name: /read a roster/i }));
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  expect(screen.getByRole("heading", { name: "When do you start?" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "When is your break?" })).toBeNull();
  await answer("10 am");
  await userEvent.click(screen.getByRole("radio", { name: "1 pm" }));
  await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
  app.unmount();
  render(<App />);
  expect(screen.getByText("Question 2 of 3")).toBeVisible();
  expect(screen.getByText("That’s right!")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Next question" }));
  await answer(/tell your boss as soon as you can/i, "Finish");
  expect(screen.getByText("You got 3 of 3 right.")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("Question 1 of 3")).toBeVisible();
  await userEvent.click(screen.getByRole("link", { name: "My progress" }));
  expect(screen.getByText(/best score 3 of 3/i)).toBeVisible();
});

test("keeps the optional email draft available from the old quiz link", async () => {
  window.history.replaceState({}, "", "/lessons/email-quiz");
  const { unmount } = render(<App />);
  await userEvent.click(screen.getByText("Write your own email"));
  await userEvent.type(screen.getByRole("textbox", { name: "Your email" }), "Hi Sam");
  unmount();
  render(<App />);
  await userEvent.click(screen.getByText("Write your own email"));
  expect(screen.getByRole("textbox", { name: "Your email" })).toHaveValue("Hi Sam");
});

test("shows feedback before advancing the conversation", async () => {
  window.history.replaceState({}, "", "/chat");
  render(<App />);
  expect(screen.queryByText("First, open the report.")).toBeNull();
  await userEvent.click(screen.getByRole("radio", { name: "I’ll press a few buttons." }));
  await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(screen.getByText("Good try.")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Next question" }));
  expect(screen.getByText("First, open the report.")).toBeVisible();
  await answer(/show me where it is/i);
  await answer(/report first, then cash/i, "Finish");
  expect(screen.getByText("You got 2 of 3 right.")).toBeVisible();
});

test("Sam speaks when tapped, can stop, and shows words if audio fails", async () => {
  const speak = jest.fn();
  const cancel = jest.fn();
  window.speechSynthesis = { speak, cancel };
  window.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  window.history.replaceState({}, "", "/lessons/roster");
  const { unmount } = render(<App />);

  try {
    await userEvent.click(screen.getByRole("button", { name: "Tap to hear Sam" }));
    expect(speak.mock.calls[0][0].text).toContain("A roster tells you when you work.");
    await userEvent.click(screen.getByRole("button", { name: "Stop Sam" }));
    expect(cancel).toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Show words" }));
    expect(screen.getByRole("button", { name: "Hide words" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("button", { name: "Hide words" }));

    speak.mockImplementationOnce(voice => voice.onerror());
    await userEvent.click(screen.getByRole("button", { name: "Tap to hear Sam" }));
    expect(screen.getByRole("status")).toHaveTextContent("The sound didn’t play.");
    expect(screen.getByRole("button", { name: "Hide words" })).toHaveAttribute("aria-expanded", "true");
  } finally {
    unmount();
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;
  }
});
