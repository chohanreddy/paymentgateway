const parisDateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeZone: "Europe/Paris",
});

const euroFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
});

export function formatDate(date) {
  return parisDateFormatter.format(new Date(`${date}T12:00:00Z`));
}

export function formatCurrency(amount) {
  return euroFormatter.format(amount);
}
