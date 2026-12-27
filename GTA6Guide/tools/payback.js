"use strict";
function moneyToCents(raw, name) {
  const value = String(raw).trim();
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(value)) {
    throw new Error(name + ": enter a non-negative amount with at most two decimal places.");
  }
  const parts = value.split(".");
  const cents = Number(parts[0]) * 100 + Number((parts[1] || "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents > 100000000000) {
    throw new Error(name + ": amount is too large (maximum 1,000,000,000).");
  }
  return cents;
}
function calculatePayback(values) {
  const cost = moneyToCents(values.cost, "Initial cost");
  const gross = moneyToCents(values.gross, "Gross income");
  const expense = moneyToCents(values.expense, "Operating cost");
  const durationText = String(values.minutes).trim();
  const minutes = Number(durationText);
  if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(durationText) || !Number.isFinite(minutes) || minutes <= 0 || minutes > 1000000) {
    throw new Error("Minutes per cycle: enter a positive number no greater than 1,000,000.");
  }
  const net = gross - expense;
  const cycles = cost === 0 ? 0 : net > 0 ? Math.ceil(cost / net) : null;
  return { netCents: net, cycles, hours: cycles === null ? null : cycles * minutes / 60 };
}
const form = document.getElementById("planner");
const errorBox = document.getElementById("planner-error");
const resultBox = document.getElementById("planner-result");
form.addEventListener("submit", function (event) {
  event.preventDefault();
  errorBox.textContent = "";
  resultBox.hidden = true;
  try {
    const result = calculatePayback({
      cost: form.elements.cost.value,
      gross: form.elements.gross.value,
      expense: form.elements.expense.value,
      minutes: form.elements.minutes.value
    });
    document.getElementById("net").textContent = (result.netCents / 100).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById("cycles").textContent = result.cycles === null ? "No payback" : result.cycles.toLocaleString("en");
    document.getElementById("hours").textContent = result.hours === null ? "Not applicable" : result.hours.toLocaleString("en", { maximumFractionDigits: 2 });
    document.getElementById("outcome").textContent = result.netCents < 0
      ? "Each cycle loses money at these figures. A zero initial cost does not remove the ongoing loss."
      : result.netCents === 0
      ? "Each cycle breaks even on operating cost and generates no surplus."
      : result.cycles === 0
      ? "There is no initial cost to recover."
      : "This is an estimate using full cycles and unchanged income, costs and duration.";
    resultBox.hidden = false;
  } catch (error) {
    errorBox.textContent = error.message;
  }
});
form.addEventListener("input", function () {
  resultBox.hidden = true;
  errorBox.textContent = "";
});
form.addEventListener("reset", function () {
  resultBox.hidden = true;
  errorBox.textContent = "";
});

