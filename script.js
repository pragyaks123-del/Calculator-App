const display = document.getElementById("display");
const modeIndicator = document.getElementById("mode-indicator");
const scientificButtons = document.querySelectorAll(".scientific-grid button");
const functionButtons = document.querySelectorAll(".function-row button");

functionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.textContent.trim().toUpperCase();

    if (value === "ON") {
      display.value = "0";
      modeIndicator.textContent = "DEG";
      return;
    }

    if (value === "RAD") {
      modeIndicator.textContent = modeIndicator.textContent === "RAD" ? "DEG" : "RAD";
      return;
    }

    if (value === "MODE") {
      modeIndicator.textContent = "MODE";
      return;
    }

    if (value === "SHIFT" || value === "ALPHA") {
      modeIndicator.textContent = value;
      return;
    }

    modeIndicator.textContent = value;
  });
});

function appendValue(value) {
  if (display.value === "0" || display.value === "Error") {
    display.value = value;
  } else {
    display.value += value;
  }
}

function closeOpenParentheses(expression) {
  const openCount = (expression.match(/\(/g) || []).length;
  const closeCount = (expression.match(/\)/g) || []).length;

  return expression + ")".repeat(Math.max(0, openCount - closeCount));
}

function toRadians(value) {
  return modeIndicator.textContent === "RAD" ? value : value * (Math.PI / 180);
}

function calculate(expression) {
  const preparedExpression = closeOpenParentheses(expression)
    .replace(/\^/g, "**")
    .replace(/\bpi\b/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/\bsin\(/g, "sin(")
    .replace(/\bcos\(/g, "cos(")
    .replace(/\btan\(/g, "tan(")
    .replace(/\bln\(/g, "Math.log(")
    .replace(/\blog\(/g, "Math.log10(")
    .replace(/\bsqrt\(/g, "Math.sqrt(");

  const sin = (value) => Math.sin(toRadians(value));
  const cos = (value) => Math.cos(toRadians(value));
  const tan = (value) => Math.tan(toRadians(value));

  return Function("sin", "cos", "tan", `"use strict"; return (${preparedExpression});`)(
    sin,
    cos,
    tan,
  );
}

scientificButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.textContent.trim();

    if (value === "C") {
      display.value = "0";
      return;
    }

    if (value === "DEL") {
      display.value = display.value.slice(0, -1) || "0";
      return;
    }

    if (value === "=") {
      try {
        const result = calculate(display.value);
        display.value = Number.isFinite(result) ? String(result) : "Error";
      } catch {
        display.value = "Error";
      }
      return;
    }

    if (["sin", "cos", "tan", "ln", "log", "sqrt"].includes(value)) {
      appendValue(`${value}(`);
      return;
    }

    if (value === "x2") {
      appendValue("^2");
      return;
    }

    if (value === "x^y") {
      appendValue("^");
      return;
    }

    if (value === "+/-") {
      if (display.value.startsWith("-")) {
        display.value = display.value.slice(1);
      } else if (display.value !== "0") {
        display.value = `-${display.value}`;
      }
      return;
    }

    appendValue(value);
  });
});
