/**
 * Todo App Bug Validation Tests
 * Story: Validate Todo App — Find and Document Bugs
 *
 * These tests demonstrate three known bugs.
 * They are expected to FAIL until the bugs are fixed.
 */

import { test, expect } from "@playwright/test";

// Helper: clear localStorage and reload so each test starts fresh
async function clearAndReload(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

// Helper: add a todo by typing text and clicking Add
async function addTodo(page: import("@playwright/test").Page, text: string) {
  await page.getByTestId("todo-input").fill(text);
  await page.getByTestId("add-button").click();
}

// ─────────────────────────────────────────────
// T1: App loads and todos can be added (FOUNDATION)
// AC: 1.1, 2.1, 3.1
// ─────────────────────────────────────────────
test.describe("T1: Foundation — app loads and todos can be added", () => {
  test("T1.1 page loads with Todo App heading", async ({ page }) => {
    await clearAndReload(page);
    await expect(page.getByTestId("app-title")).toBeVisible();
    await expect(page.getByTestId("app-title")).toHaveText("Todo App");
  });

  test("T1.2 adding a todo shows it in the list", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Test todo 1");
    await expect(page.getByTestId("todo-list")).toContainText("Test todo 1");
  });

  test("T1.3 adding a second todo shows both in the list", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Test todo 1");
    await addTodo(page, "Test todo 2");
    await expect(page.getByTestId("todo-list")).toContainText("Test todo 1");
    await expect(page.getByTestId("todo-list")).toContainText("Test todo 2");
  });
});

// ─────────────────────────────────────────────
// T2: Delete functionality
// BUG 1: Delete only hides (sets hidden:true), doesn't remove from state.
//        Deleted todo reappears after page refresh.
// AC: 1.1, 1.2
// ─────────────────────────────────────────────
test.describe("T2: Delete functionality (BUG 1)", () => {
  test("T2.1 clicking Delete removes the todo from the list immediately", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Test todo 1");
    await addTodo(page, "Test todo 2");

    // Click Delete on the first list item's delete button
    const deleteBtn = page.getByRole("button", { name: "Delete" }).first();
    await deleteBtn.click();

    // "Test todo 1" should no longer appear in the list
    await expect(page.getByTestId("todo-list")).not.toContainText("Test todo 1");
    await expect(page.getByTestId("todo-list")).toContainText("Test todo 2");
  });

  test("T2.2 deleted todo does not reappear after page refresh", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Test todo 1");
    await addTodo(page, "Test todo 2");

    // Delete the first todo
    const deleteBtn = page.getByRole("button", { name: "Delete" }).first();
    await deleteBtn.click();

    // Reload the page — deleted todo must stay gone
    await page.reload();
    await expect(page.getByTestId("todo-list")).not.toContainText("Test todo 1");
    await expect(page.getByTestId("todo-list")).toContainText("Test todo 2");
  });
});

// ─────────────────────────────────────────────
// T3: Status counter accuracy
// BUG 2: completedCount is hardcoded to 0
// AC: 2.1, 2.2
// ─────────────────────────────────────────────
test.describe("T3: Status counter accuracy (BUG 2)", () => {
  test("T3.1 footer shows correct initial counts", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Count todo A");
    await addTodo(page, "Count todo B");

    const status = page.getByTestId("status-text");
    await expect(status).toHaveText("2 active, 0 completed");
  });

  test("T3.2 completing one todo updates the counter to 1 completed", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Count todo A");
    await addTodo(page, "Count todo B");

    // Toggle the first todo checkbox
    await page.getByRole("checkbox").first().click();

    const status = page.getByTestId("status-text");
    await expect(status).toHaveText("1 active, 1 completed", {
      message: `Expected "1 active, 1 completed" but got: ${await status.textContent()}`,
    });
  });

  test("T3.3 completing both todos updates the counter to 2 completed", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Count todo A");
    await addTodo(page, "Count todo B");

    await page.getByRole("checkbox").first().click();
    await page.getByRole("checkbox").last().click();

    const status = page.getByTestId("status-text");
    await expect(status).toHaveText("0 active, 2 completed", {
      message: `Expected "0 active, 2 completed" but got: ${await status.textContent()}`,
    });
  });

  test("T3.4 unchecking a todo decrements the completed count", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Count todo A");
    await addTodo(page, "Count todo B");

    await page.getByRole("checkbox").first().click();
    await page.getByRole("checkbox").last().click();
    // Uncheck the first
    await page.getByRole("checkbox").first().click();

    const status = page.getByTestId("status-text");
    await expect(status).toHaveText("1 active, 1 completed", {
      message: `Expected "1 active, 1 completed" but got: ${await status.textContent()}`,
    });
  });
});

// ─────────────────────────────────────────────
// T4: Filter — Active
// BUG 3: "active" filter returns true for ALL todos (should be !t.completed)
// AC: 3.1
// ─────────────────────────────────────────────
test.describe("T4: Filter — Active (BUG 3)", () => {
  test("T4.1 Active filter shows only incomplete todos", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Active todo");
    await addTodo(page, "Completed todo");

    // Mark second todo as completed
    await page.getByRole("checkbox").last().click();

    // Click Active filter
    await page.getByTestId("filter-active").click();

    const list = page.getByTestId("todo-list");
    await expect(list).toContainText("Active todo");
    await expect(list).not.toContainText("Completed todo", {
      message: 'Expected "Completed todo" to be hidden when Active filter is selected, but it is still visible.',
    });
  });
});

// ─────────────────────────────────────────────
// T5: Filter — Completed
// AC: 3.2
// ─────────────────────────────────────────────
test.describe("T5: Filter — Completed", () => {
  test("T5.1 Completed filter shows only completed todos", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Active todo");
    await addTodo(page, "Completed todo");

    await page.getByRole("checkbox").last().click();

    await page.getByTestId("filter-completed").click();

    const list = page.getByTestId("todo-list");
    await expect(list).not.toContainText("Active todo");
    await expect(list).toContainText("Completed todo");
  });
});

// ─────────────────────────────────────────────
// T6: Filter — All
// AC: 3.3
// ─────────────────────────────────────────────
test.describe("T6: Filter — All", () => {
  test("T6.1 All filter shows both active and completed todos", async ({ page }) => {
    await clearAndReload(page);
    await addTodo(page, "Active todo");
    await addTodo(page, "Completed todo");

    await page.getByRole("checkbox").last().click();

    // Switch to Active then back to All
    await page.getByTestId("filter-active").click();
    await page.getByTestId("filter-all").click();

    const list = page.getByTestId("todo-list");
    await expect(list).toContainText("Active todo");
    await expect(list).toContainText("Completed todo");
  });
});
