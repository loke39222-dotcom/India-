import { jsPDF } from 'jspdf';
import type { SavedTrip } from '../types/travel';

export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function exportTripToPdf(trip: SavedTrip): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 50;
    }
  };

  // Header
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('TripBudget India', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(trip.title, margin, 58);
  doc.setFontSize(9.5);
  doc.text(
    `${trip.startingCity} to ${trip.destination}  |  ${trip.startDate}  |  ${trip.days} Days  |  ${trip.travellers} Traveller(s)`,
    margin,
    74
  );

  y = 114;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Trip Summary', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(trip.aiSummary, maxWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 13 + 10;

  // Budget Table
  ensureSpace(140);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Estimated Budget Breakdown (INR)', margin, y);
  y += 16;

  const rows: [string, number][] = [
    ['Transportation (intercity)', trip.budgetBreakdown.transportation],
    ['Accommodation', trip.budgetBreakdown.accommodation],
    ['Food & dining', trip.budgetBreakdown.food],
    ['Sightseeing & entry tickets', trip.budgetBreakdown.sightseeing],
    ['Local transportation', trip.budgetBreakdown.localTransport],
    ['Shopping & souvenirs', trip.budgetBreakdown.shopping],
    ['Emergency buffer', trip.budgetBreakdown.emergency],
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  rows.forEach(([label, val]) => {
    doc.text(label, margin, y);
    doc.text(`INR ${Math.round(val).toLocaleString('en-IN')}`, pageWidth - margin, y, {
      align: 'right',
    });
    y += 15;
  });

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y - 4, pageWidth - margin, y - 4);
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.text('Total Estimated Cost', margin, y);
  doc.text(`INR ${Math.round(trip.estimatedTotalInr).toLocaleString('en-IN')}`, pageWidth - margin, y, {
    align: 'right',
  });
  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.text('Cost Per Person', margin, y);
  doc.text(`INR ${Math.round(trip.costPerPersonInr).toLocaleString('en-IN')}`, pageWidth - margin, y, {
    align: 'right',
  });
  y += 15;
  doc.text(trip.isBudgetExceeded ? 'Estimated Overage' : 'Remaining Budget', margin, y);
  doc.text(
    `INR ${Math.abs(Math.round(trip.totalBudgetInr - trip.estimatedTotalInr)).toLocaleString('en-IN')}`,
    pageWidth - margin,
    y,
    { align: 'right' }
  );
  y += 24;

  // Itinerary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Day-Wise Itinerary', margin, y);
  y += 18;

  trip.itineraryDays.forEach((day) => {
    ensureSpace(120);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 118, 110);
    doc.text(
      `Day ${day.day}: ${day.theme}  (Est. INR ${Math.round(day.dailyEstimatedInr).toLocaleString('en-IN')})`,
      margin,
      y
    );
    y += 15;
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    day.slots.forEach((slot) => {
      const line = `${slot.timeOfDay} — ${slot.place} (${slot.duration}): ${slot.activity}`;
      const wrapped = doc.splitTextToSize(line, maxWidth - 10);
      ensureSpace(wrapped.length * 12 + 8);
      doc.text(wrapped, margin + 10, y);
      y += wrapped.length * 12 + 4;
    });
    y += 8;
  });

  // Disclaimer
  ensureSpace(44);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const discLines = doc.splitTextToSize(trip.priceDisclaimer, maxWidth);
  doc.text(discLines, margin, y + 6);

  const safeName = trip.destination.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`tripbudget-${safeName}-${trip.days}d.pdf`);
}

export function buildShareSummary(trip: SavedTrip): string {
  return [
    `TripBudget India Plan: ${trip.title}`,
    `Route: ${trip.startingCity} -> ${trip.destination}`,
    `Dates: ${trip.startDate} (${trip.days} days, ${trip.travellers} traveller(s))`,
    `Budget: ${formatInr(trip.totalBudgetInr)} | Estimated Total: ${formatInr(trip.estimatedTotalInr)} (${formatInr(trip.costPerPersonInr)}/person)`,
    `Style: ${trip.travelStyle} · ${trip.transportation} · ${trip.accommodation}`,
    '',
    'Highlights:',
    ...trip.itineraryDays.slice(0, 5).map((d) => `Day ${d.day}: ${d.theme}`),
    '',
    'Note: Costs are indicative INR estimates; verify live fares before booking.',
  ].join('\n');
}
