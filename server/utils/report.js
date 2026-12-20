const { run } = require('./db');
const DAY = 86400000, d0 = s => new Date(s + 'T00:00:00'), iso = d => d.toLocaleDateString('en-CA');

exports.BOOKING_SELECT = '*, guest:guests(*), room:rooms(*), extras:booking_extras(*)';
exports.nightsOf = b => Math.max(1, Math.round((d0(b.check_out) - d0(b.check_in)) / DAY));
exports.invoiceOf = (b, taxRate) => {
  const nights = exports.nightsOf(b), rate = +b.room.price, roomTotal = nights * rate;
  const extrasTotal = b.extras.reduce((s, x) => s + +x.price, 0), subtotal = roomTotal + extrasTotal;
  const tax = +(subtotal * taxRate / 100).toFixed(2);
  return { nights, rate, roomTotal, extras: b.extras, extrasTotal, subtotal, taxRate, tax, total: +(subtotal + tax).toFixed(2) };
};

// Numbers for the dashboard and reports page
exports.summary = async db => {
  const [rooms, bookings, feedback, settings] = await Promise.all([
    run(db.from('rooms').select('*').order('number')),
    run(db.from('bookings').select(exports.BOOKING_SELECT)),
    run(db.from('feedback').select('rating')),
    run(db.from('settings').select('*').eq('id', 1).single())]);
  const byStatus = {}; rooms.forEach(r => byStatus[r.status] = (byStatus[r.status] || 0) + 1);
  const revenueByType = {}; let revenue = 0;
  bookings.filter(b => b.status === 'checked-out').forEach(b => {
    const t = exports.invoiceOf(b, +settings.tax_rate).total; revenue += t; revenueByType[b.room.type] = (revenueByType[b.room.type] || 0) + t;
  });
  const today = iso(new Date()), active = bookings.filter(b => ['reserved', 'checked-in'].includes(b.status));
  // Demand outlook: share of rooms booked on each of the next 7 nights
  const outlook = Array.from({ length: 7 }, (_, i) => {
    const date = iso(new Date(+d0(today) + i * DAY)), booked = active.filter(b => b.check_in <= date && b.check_out > date).length;
    return { date, booked, pct: rooms.length ? Math.round(booked / rooms.length * 100) : 0 };
  });
  return {
    rooms, totalRooms: rooms.length, byStatus, occupancy: rooms.length ? Math.round((byStatus.occupied || 0) / rooms.length * 100) : 0,
    revenue: +revenue.toFixed(2), revenueByType, outlook,
    arrivalsToday: bookings.filter(b => b.status === 'reserved' && b.check_in <= today).length,
    avgRating: feedback.length ? +(feedback.reduce((a, f) => a + f.rating, 0) / feedback.length).toFixed(1) : null, ratingCount: feedback.length,
  };
};
