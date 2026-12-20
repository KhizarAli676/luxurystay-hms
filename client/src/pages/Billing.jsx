import { useState } from 'react';
import { api } from '../api.js';
import { Err, Icon, Page, Table, Tag, day, money, useAct, useLoad } from '../ui.jsx';
export default function Billing() {
  const [books, , e] = useLoad('billing', () => api.get('/bookings')), [inv, setInv] = useState(null), [err, act] = useAct();
  // The server works out the invoice (nights, extras, tax, total)
  const open = id => act(async () => setInv(await api.get(`/bookings/${id}/invoice`)))();
  const b = inv && inv.booking, i = inv && inv.invoice;
  return <Page title="Billing" note="Open any booking to see its invoice. Totals include extra services and tax.">
    <Err msg={err || e} />
    <Table head={['Guest', 'Room', 'Stay', 'Status', '']} rows={(books || []).filter(x => x.status !== 'cancelled').map(x => [x.guest?.name, x.room?.number, `${day(x.check_in)} to ${day(x.check_out)}`, <Tag s={x.status} />,
      <button className="btn sm" onClick={() => open(x.id)}><Icon name="Billing" />View invoice</button>])} />
    {inv && <div className="modal" onClick={() => setInv(null)}><div className="paper" onClick={ev => ev.stopPropagation()}>
      <h2>Invoice</h2>
      <p>{b.guest.name}<br />Room {b.room.number} ({b.room.type})<br />{day(b.check_in)} to {day(b.check_out)}</p>
      <table><tbody>
        <tr><td>{i.nights} night(s) at {money(i.rate)}</td><td>{money(i.roomTotal)}</td></tr>
        {i.extras.map(x => <tr key={x.id}><td>{x.name}</td><td>{money(x.price)}</td></tr>)}
        <tr><td>Tax ({i.taxRate}%)</td><td>{money(i.tax)}</td></tr>
        <tr className="total"><td>Total due</td><td>{money(i.total)}</td></tr></tbody></table>
      <div className="inline noprint">
        <button className="btn" onClick={() => window.print()}><Icon name="Print" />Print invoice</button>
        {b.guest.email && <a className="btn ghost" href={`mailto:${b.guest.email}?subject=Your LuxuryStay invoice&body=Total due: ${money(i.total)}`}><Icon name="Mail" />Email invoice</a>}
        <button className="btn ghost" onClick={() => setInv(null)}><Icon name="Close" />Close</button></div></div></div>}
  </Page>;
}
