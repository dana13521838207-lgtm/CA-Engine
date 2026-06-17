const cards = Array.from(document.querySelectorAll(".status-card"));
const note = document.querySelector(".status-note");
const searchMarketButton = document.querySelector("#search-market");
const marketModal = document.querySelector("#market-modal");
const marketRows = Array.from(document.querySelectorAll(".market-row:not(.market-head)"));
const closeMarketButton = document.querySelector(".dialog-close");
const cancelMarketButton = document.querySelector(".cancel-market");
const confirmMarketButton = document.querySelector(".confirm-market");
const marketField = document.querySelector("#market");
const securityNameField = document.querySelector("#security-name");
const linkedMarketLabels = [securityNameField.closest("label"), marketField.closest("label")];
const entitledBalance = document.querySelector('[data-balance-role="entitled"]');
const confirmedBalance = document.querySelector('[data-balance-role="confirmed"]');

const notes = [
  "Entitled Balance selected. The source entitlement amount is ready for confirmation.",
  "Confirmed Balance selected. The confirmed amount is locked for downstream reconciliation.",
  "Position Recon selected. Matching result is highlighted for position comparison.",
  "Cash Recon selected. Cash statement and net amount are aligned.",
  "Voucher Gen selected. The event has completed voucher generation."
];

function selectStep(index) {
  cards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === index);
    card.classList.toggle("is-passed", cardIndex < index);
  });

  if (note) {
    note.textContent = notes[index];
  }
}

function normalizeAmount(value) {
  return value.replace(/[^\d.-]/g, "");
}

function updateBalanceMismatchState() {
  const isMismatch = normalizeAmount(entitledBalance.textContent) !== normalizeAmount(confirmedBalance.textContent);
  entitledBalance.classList.toggle("is-mismatch", isMismatch);
  confirmedBalance.classList.toggle("is-mismatch", isMismatch);
}

function setMarketLinkedState(isLinked) {
  linkedMarketLabels.forEach((label) => {
    label.classList.toggle("is-market-linked", isLinked);
  });
}

cards.forEach((card, index) => {
  card.addEventListener("click", () => selectStep(index));
  card.addEventListener("keydown", (event) => {
    const nextKeys = ["ArrowRight", "ArrowDown"];
    const prevKeys = ["ArrowLeft", "ArrowUp"];

    if (nextKeys.includes(event.key) || prevKeys.includes(event.key)) {
      event.preventDefault();
      const direction = nextKeys.includes(event.key) ? 1 : -1;
      const nextIndex = (index + direction + cards.length) % cards.length;
      cards[nextIndex].focus();
      selectStep(nextIndex);
    }
  });
});

updateBalanceMismatchState();

function openMarketModal() {
  marketModal.classList.add("is-open");
  marketModal.setAttribute("aria-hidden", "false");
  const selectedRow = document.querySelector(".market-row.is-selected:not(.market-head)") || marketRows[0];
  selectedRow.focus();
}

function closeMarketModal() {
  marketModal.classList.remove("is-open");
  marketModal.setAttribute("aria-hidden", "true");
  searchMarketButton.focus();
}

function selectMarketRow(row) {
  marketRows.forEach((marketRow) => {
    marketRow.classList.toggle("is-selected", marketRow === row);
  });
  if (!Array.from(marketField.options).some((option) => option.value === row.dataset.market)) {
    marketField.add(new Option(row.dataset.market, row.dataset.market));
  }
  marketField.value = row.dataset.market;
  securityNameField.value = row.dataset.securityName;
}

searchMarketButton.addEventListener("click", openMarketModal);
searchMarketButton.addEventListener("mouseenter", () => setMarketLinkedState(true));
searchMarketButton.addEventListener("mouseleave", () => setMarketLinkedState(false));
searchMarketButton.addEventListener("focus", () => setMarketLinkedState(true));
searchMarketButton.addEventListener("blur", () => setMarketLinkedState(false));
closeMarketButton.addEventListener("click", closeMarketModal);
cancelMarketButton.addEventListener("click", closeMarketModal);

marketModal.addEventListener("click", (event) => {
  if (event.target === marketModal) {
    closeMarketModal();
  }
});

marketRows.forEach((row) => {
  row.addEventListener("click", () => selectMarketRow(row));
  row.addEventListener("dblclick", () => {
    selectMarketRow(row);
    confirmMarketButton.click();
  });
});

confirmMarketButton.addEventListener("click", () => {
  const selectedRow = document.querySelector(".market-row.is-selected:not(.market-head)") || marketRows[0];
  selectMarketRow(selectedRow);
  closeMarketModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && marketModal.classList.contains("is-open")) {
    closeMarketModal();
  }
});
