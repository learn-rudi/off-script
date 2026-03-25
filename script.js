const CONFIG = {
  auditBookingUrl: "https://calendly.com/",
  newsletterAction: "",
  newsletterMethod: "POST",
};

const STEPS = ["lifestyle", "finances", "location", "results"];

const LOCATIONS = [
  { name: "Mexico (MCOL)", factor: 0.55, flag: "🇲🇽", detail: "Merida, CDMX, Oaxaca" },
  { name: "Portugal (MCOL)", factor: 0.65, flag: "🇵🇹", detail: "Lisbon, Porto, Algarve" },
  { name: "Costa Rica (MCOL)", factor: 0.6, flag: "🇨🇷", detail: "San Jose, Guanacaste" },
  { name: "Colombia (LCOL)", factor: 0.45, flag: "🇨🇴", detail: "Medellin, Bogota, Cartagena" },
  { name: "Spain (MCOL)", factor: 0.7, flag: "🇪🇸", detail: "Valencia, Malaga, Barcelona" },
  { name: "Thailand (LCOL)", factor: 0.4, flag: "🇹🇭", detail: "Bangkok, Chiang Mai" },
  { name: "Stay in the US", factor: 1, flag: "🇺🇸", detail: "Current cost of living" },
];

const state = {
  step: 0,
  fadeVisible: true,
  data: {
    income: 200000,
    monthlySpend: 8000,
    savings: 250000,
    investments: 150000,
    debt: 50000,
    passiveIncome: 0,
    location: 0,
  },
};

const app = document.getElementById("app");

let transitionTimer = null;
let ctaTimer = null;
let numberFrame = null;

function fmt(value) {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded).toLocaleString("en-US");
  return rounded < 0 ? `-$${abs}` : `$${abs}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function computeMetrics() {
  const location = LOCATIONS[state.data.location];
  const adjustedMonthly = state.data.monthlySpend * location.factor;
  const netMonthlyNeed = Math.max(0, adjustedMonthly - state.data.passiveIncome);
  const annualNeed = netMonthlyNeed * 12;
  const freedomNumber = annualNeed * 25;
  const netWorth = state.data.savings + state.data.investments - state.data.debt;
  const gap = Math.max(0, freedomNumber - netWorth);
  const annualSavingsAssumption = state.data.income * 0.3;
  const yearsAtCurrentRate = gap > 0 && annualSavingsAssumption > 0 ? Math.ceil(gap / annualSavingsAssumption) : 0;
  const pctThere = freedomNumber === 0 ? 100 : clamp(Math.round((netWorth / freedomNumber) * 100), 0, 100);
  const monthlySurplus = Math.round(state.data.income / 12 - state.data.monthlySpend);

  return {
    location,
    adjustedMonthly,
    netMonthlyNeed,
    annualNeed,
    freedomNumber,
    netWorth,
    gap,
    yearsAtCurrentRate,
    pctThere,
    monthlySurplus,
  };
}

function sliderMarkup({ key, label, sublabel, min, max, step, value }) {
  const pct = ((value - min) / (max - min)) * 100;

  return `
    <div class="slider-group">
      <div class="slider-top">
        <div class="slider-label-wrap">
          <span class="slider-label">${label}</span>
          ${sublabel ? `<span class="slider-sublabel">${sublabel}</span>` : ""}
        </div>
        <span class="slider-value" data-slider-value="${key}">${fmt(value)}</span>
      </div>
      <input
        class="slider-input"
        data-slider="${key}"
        type="range"
        min="${min}"
        max="${max}"
        step="${step}"
        value="${value}"
        style="--fill: ${pct}%;"
      />
      <div class="slider-scale">
        <span>${fmt(min)}</span>
        <span>${fmt(max)}</span>
      </div>
    </div>
  `;
}

function stepHeader(current, title, description) {
  return `
    <p class="eyebrow">${current}</p>
    <h2 class="title">${title}</h2>
    <p class="description">${description}</p>
  `;
}

function renderLifestyle(metrics) {
  return `
    ${stepHeader(
      "Step 1 of 4",
      "Your current life costs<br />more than you think.",
      "Most high earners have never calculated what freedom actually requires. Start with what your life looks like today."
    )}
    ${sliderMarkup({
      key: "income",
      label: "Annual Household Income",
      min: 75000,
      max: 750000,
      step: 5000,
      value: state.data.income,
    })}
    ${sliderMarkup({
      key: "monthlySpend",
      label: "Monthly Spending",
      sublabel: "everything",
      min: 2000,
      max: 25000,
      step: 250,
      value: state.data.monthlySpend,
    })}
    <div class="summary-chip">
      <span class="summary-chip-label">Your monthly surplus</span>
      <span
        class="summary-chip-value ${metrics.monthlySurplus >= 0 ? "is-positive" : "is-negative"}"
        data-monthly-surplus
      >
        ${metrics.monthlySurplus >= 0 ? "+" : ""}${fmt(metrics.monthlySurplus)}<span class="helper-text">/mo</span>
      </span>
    </div>
    <button class="btn btn-primary btn-block" data-go-to="1">Continue</button>
  `;
}

function renderFinances(metrics) {
  return `
    ${stepHeader(
      "Step 2 of 4",
      "You have more options<br />than you can see.",
      "Your net position determines your starting line. Most people are closer than they believe."
    )}
    ${sliderMarkup({
      key: "savings",
      label: "Liquid Savings",
      sublabel: "cash, money market",
      min: 0,
      max: 1000000,
      step: 5000,
      value: state.data.savings,
    })}
    ${sliderMarkup({
      key: "investments",
      label: "Invested Assets",
      sublabel: "401k, brokerage, IRA",
      min: 0,
      max: 2000000,
      step: 10000,
      value: state.data.investments,
    })}
    ${sliderMarkup({
      key: "debt",
      label: "Total Debt",
      sublabel: "mortgage, loans, cards",
      min: 0,
      max: 500000,
      step: 5000,
      value: state.data.debt,
    })}
    ${sliderMarkup({
      key: "passiveIncome",
      label: "Monthly Passive Income",
      sublabel: "rental, dividends, side",
      min: 0,
      max: 10000,
      step: 250,
      value: state.data.passiveIncome,
    })}
    <div class="summary-chip">
      <span class="summary-chip-label">Your net position</span>
      <span
        class="summary-chip-value ${metrics.netWorth >= 0 ? "is-positive" : "is-negative"}"
        data-net-position
      >${fmt(metrics.netWorth)}</span>
    </div>
    <div class="button-row">
      <button class="btn btn-secondary btn-flex-1" data-go-to="0">Back</button>
      <button class="btn btn-primary btn-flex-2" data-go-to="2">Continue</button>
    </div>
  `;
}

function renderLocation() {
  const locationCards = LOCATIONS.map((location, index) => {
    const selected = state.data.location === index;
    const reduction = location.factor < 1 ? `-${Math.round((1 - location.factor) * 100)}%` : "Baseline";

    return `
      <button class="location-card ${selected ? "is-selected" : ""}" data-location="${index}" type="button">
        <span class="location-left">
          <span class="location-flag">${location.flag}</span>
          <span>
            <span class="location-name">${location.name}</span>
            <span class="location-detail">${location.detail}</span>
          </span>
        </span>
        <span class="location-right">
          <span class="location-factor ${location.factor < 1 ? "is-positive" : "is-neutral"}">${reduction}</span>
          <span class="location-meta">cost of living</span>
        </span>
      </button>
    `;
  }).join("");

  return `
    ${stepHeader(
      "Step 3 of 4",
      "Where you live changes<br />everything.",
      "The same income buys radically different lives in different places. Pick the destination that pulls you."
    )}
    <div class="location-list">${locationCards}</div>
    <div class="button-row">
      <button class="btn btn-secondary btn-flex-1" data-go-to="1">Back</button>
      <button class="btn btn-accent btn-flex-2" data-go-to="3">Calculate My Freedom Number</button>
    </div>
  `;
}

function newsletterMarkup() {
  if (!CONFIG.newsletterAction) {
    return `
      <div class="newsletter">
        <div class="newsletter-label">Newsletter signup</div>
        <p class="newsletter-note">
          Add your email service form endpoint in <code>script.js</code> to enable this form on GitHub Pages.
        </p>
      </div>
    `;
  }

  return `
    <div class="newsletter">
      <div class="newsletter-label">Get the Off Script newsletter. One money insight per week.</div>
      <form class="newsletter-form" action="${CONFIG.newsletterAction}" method="${CONFIG.newsletterMethod}">
        <input class="newsletter-input" type="email" name="email" placeholder="your@email.com" required />
        <button class="btn btn-primary" type="submit">Subscribe</button>
      </form>
    </div>
  `;
}

function resultSubline(metrics) {
  const country = metrics.location.name.split(" (")[0];

  if (state.data.passiveIncome > 0) {
    return `
      Based on ${fmt(metrics.adjustedMonthly)}/mo in ${country}, minus ${fmt(state.data.passiveIncome)}/mo passive income, x 25 years.
    `;
  }

  return `Based on ${fmt(metrics.adjustedMonthly)}/mo in ${country} x 25 years (4% rule).`;
}

function progressGradient(pctThere) {
  if (pctThere >= 80) {
    return "linear-gradient(90deg, #4a8c5c, #6aad7c)";
  }

  if (pctThere >= 50) {
    return "linear-gradient(90deg, #c4a03e, #d4b85e)";
  }

  return "linear-gradient(90deg, #c45d3e, #d4825e)";
}

function renderResults(metrics) {
  const locationName = metrics.location.factor < 1 ? ` in ${metrics.location.name.split(" (")[0]}` : "";
  const monthlyNeedLabel = state.data.passiveIncome > 0 ? "Net Monthly Need" : "Monthly Need";
  const monthlyNeedNote =
    state.data.passiveIncome > 0
      ? `${fmt(metrics.adjustedMonthly)} lifestyle spend minus ${fmt(state.data.passiveIncome)} passive income`
      : metrics.location.factor < 1
        ? `Down ${fmt(state.data.monthlySpend - metrics.adjustedMonthly)} vs. US`
        : "Current baseline spending";

  return `
    <p class="eyebrow">Your Results</p>
    <h2 class="title">Your Freedom Number</h2>
    <p class="description">
      This is what financial independence looks like for you${locationName}.
    </p>

    <section class="results-hero stagger delay-1">
      <div class="result-label">Your Freedom Number</div>
      <div class="result-number" data-animated-number>${fmt(metrics.freedomNumber)}</div>
      <div class="result-description">${resultSubline(metrics)}</div>
    </section>

    <section class="stats-grid">
      <article class="card stagger delay-2">
        <div class="metric-label">${monthlyNeedLabel}</div>
        <div class="metric-value">${fmt(metrics.netMonthlyNeed)}</div>
        <div class="metric-note">${monthlyNeedNote}</div>
      </article>
      <article class="card stagger delay-3">
        <div class="metric-label">Net Worth Today</div>
        <div class="metric-value">${fmt(metrics.netWorth)}</div>
        <div class="metric-note">${metrics.pctThere}% of the way there</div>
      </article>
      <article class="card stagger delay-4">
        <div class="metric-label">The Gap</div>
        <div class="metric-value ${metrics.gap > 0 ? "is-negative" : "is-positive"}">${metrics.gap > 0 ? fmt(metrics.gap) : "You're there"}</div>
        <div class="metric-note">${metrics.gap > 0 ? "Remaining to close" : "Freedom is funded"}</div>
      </article>
      <article class="card stagger delay-5">
        <div class="metric-label">Years to Freedom</div>
        <div class="metric-value">${metrics.yearsAtCurrentRate === 0 ? "Now" : `~${metrics.yearsAtCurrentRate}`}</div>
        <div class="metric-note">${metrics.yearsAtCurrentRate > 0 ? "Assuming 30% annual savings" : "You have options right now"}</div>
      </article>
    </section>

    <section class="progress-card stagger delay-5">
      <div class="progress-top">
        <span class="progress-title">Progress to Freedom</span>
        <span class="progress-percent">${metrics.pctThere}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${metrics.pctThere}%; background: ${progressGradient(metrics.pctThere)};"></div>
      </div>
      <div class="progress-footer helper-text">
        <span>Today: ${fmt(metrics.netWorth)}</span>
        <span>Freedom: ${fmt(metrics.freedomNumber)}</span>
      </div>
    </section>

    <section class="cta-panel" data-cta-panel>
      <div class="cta-title">A number is not a plan.</div>
      <p class="cta-copy">
        The Freedom Number tells you where you're headed. A Freedom Audit tells you exactly how to get there: your money story, your real options, and a prioritized action plan. 90 minutes. ${fmt(1500)}.
      </p>
      <div class="cta-actions">
        <a class="btn btn-accent" href="${CONFIG.auditBookingUrl}" target="_blank" rel="noreferrer">Book a Freedom Audit</a>
        <button class="btn btn-secondary" type="button" data-go-to="0">Recalculate</button>
      </div>
      ${newsletterMarkup()}
    </section>

    <p class="disclaimer">
      This calculator provides estimates for educational purposes. Your actual Freedom Number depends on taxes, healthcare, returns, and personal constraints. The audit is where those details get modeled.
    </p>
  `;
}

function renderStep(metrics) {
  if (state.step === 0) {
    return renderLifestyle(metrics);
  }

  if (state.step === 1) {
    return renderFinances(metrics);
  }

  if (state.step === 2) {
    return renderLocation();
  }

  return renderResults(metrics);
}

function render() {
  const metrics = computeMetrics();
  const stepsMarkup = STEPS.map((_, index) => {
    const classes = index <= state.step ? "step-pill is-active" : "step-pill";
    return `<span class="${classes}"></span>`;
  }).join("");

  app.innerHTML = `
    <main class="page">
      <header class="header">
        <div class="header-brand">
          <span class="brand-name">Off Script</span>
          <span class="brand-label">Freedom Number Calculator</span>
        </div>
        <div class="step-indicator" aria-label="Progress">${stepsMarkup}</div>
      </header>

      <section class="content">
        <div class="fade-panel ${state.fadeVisible ? "is-visible" : "is-hidden"}">
          ${renderStep(metrics)}
        </div>
      </section>
    </main>
  `;

  bindEvents();
  runStepAnimations(metrics);
}

function runStepAnimations(metrics) {
  if (state.step !== 3) {
    clearResultsTimers();
    return;
  }

  animateFreedomNumber(metrics.freedomNumber);
  ctaTimer = window.setTimeout(() => {
    const ctaPanel = app.querySelector("[data-cta-panel]");
    if (ctaPanel) {
      ctaPanel.classList.add("is-visible");
    }
  }, 1800);
}

function clearResultsTimers() {
  if (ctaTimer) {
    window.clearTimeout(ctaTimer);
    ctaTimer = null;
  }

  if (numberFrame) {
    window.cancelAnimationFrame(numberFrame);
    numberFrame = null;
  }
}

function animateFreedomNumber(targetValue) {
  const node = app.querySelector("[data-animated-number]");

  if (!node) {
    return;
  }

  if (numberFrame) {
    window.cancelAnimationFrame(numberFrame);
  }

  const duration = 800;
  const startTime = performance.now();
  const startValue = 0;

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(startValue + (targetValue - startValue) * eased);
    node.textContent = fmt(current);

    if (progress < 1) {
      numberFrame = window.requestAnimationFrame(tick);
    }
  }

  numberFrame = window.requestAnimationFrame(tick);
}

function bindEvents() {
  app.querySelectorAll("[data-go-to]").forEach((button) => {
    button.addEventListener("click", () => {
      goTo(Number(button.dataset.goTo));
    });
  });

  app.querySelectorAll("[data-slider]").forEach((slider) => {
    slider.addEventListener("input", (event) => {
      const { slider: key } = event.target.dataset;
      state.data[key] = Number(event.target.value);
      updateActiveStepState(event.target, key);
    });
  });

  app.querySelectorAll("[data-location]").forEach((button) => {
    button.addEventListener("click", () => {
      state.data.location = Number(button.dataset.location);
      syncLocationCards();
    });
  });
}

function updateActiveStepState(slider, key) {
  const min = Number(slider.min);
  const max = Number(slider.max);
  const pct = ((state.data[key] - min) / (max - min)) * 100;
  const sliderValue = app.querySelector(`[data-slider-value="${key}"]`);

  slider.style.setProperty("--fill", `${pct}%`);

  if (sliderValue) {
    sliderValue.textContent = fmt(state.data[key]);
  }

  const metrics = computeMetrics();

  if (state.step === 0) {
    syncMonthlySurplus(metrics);
    return;
  }

  if (state.step === 1) {
    syncNetPosition(metrics);
  }
}

function syncMonthlySurplus(metrics) {
  const node = app.querySelector("[data-monthly-surplus]");

  if (!node) {
    return;
  }

  node.classList.toggle("is-positive", metrics.monthlySurplus >= 0);
  node.classList.toggle("is-negative", metrics.monthlySurplus < 0);
  node.innerHTML = `${metrics.monthlySurplus >= 0 ? "+" : ""}${fmt(metrics.monthlySurplus)}<span class="helper-text">/mo</span>`;
}

function syncNetPosition(metrics) {
  const node = app.querySelector("[data-net-position]");

  if (!node) {
    return;
  }

  node.classList.toggle("is-positive", metrics.netWorth >= 0);
  node.classList.toggle("is-negative", metrics.netWorth < 0);
  node.textContent = fmt(metrics.netWorth);
}

function syncLocationCards() {
  app.querySelectorAll("[data-location]").forEach((button) => {
    const isSelected = Number(button.dataset.location) === state.data.location;
    button.classList.toggle("is-selected", isSelected);
  });
}

function goTo(nextStep) {
  clearResultsTimers();

  if (transitionTimer) {
    window.clearTimeout(transitionTimer);
  }

  state.fadeVisible = false;
  render();

  transitionTimer = window.setTimeout(() => {
    state.step = nextStep;
    state.fadeVisible = true;
    render();
  }, 300);
}

render();
