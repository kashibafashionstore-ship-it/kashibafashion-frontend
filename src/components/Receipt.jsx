import { formatDate, formatTime, money } from "../utils/format";
import { lineTotal } from "../utils/calc";

// Optimised for thermal printers (58mm / 80mm).
export default function Receipt({
  shop,
  seller,
  items,
  totals,
  receiptNo,
  date,
  width = 58,
}) {
  const rows = items.filter((i) => Number(i.qty) > 0);

  return (
    <div className={`receipt receipt-${width}`} style={{ fontWeight: 700 }}>
      <div className="r-center">
        <div className="r-shop">{shop.name}</div>
        {shop.address && (
          <div style={{ whiteSpace: "pre-line" }}>{shop.address}</div>
        )}
        {shop.phone && <div>Ph: {shop.phone}</div>}
      </div>

      <hr className="r-sep" />

      <div className="r-row">
        <span>Bill #{receiptNo}</span>
      </div>

      <div className="r-row">
        <span>{formatDate(date)}</span>
        <span>{formatTime(date)}</span>
      </div>

      {seller && (
        <div className="r-row r-bold">
          <span>Seller: {seller}</span>
        </div>
      )}

      <hr className="r-sep" />

      <div className="r-row r-bold">
        <span>Item</span>
        <span>Amount</span>
      </div>

      <hr className="r-sep-solid" />

      {rows.map((item) => (
        <div key={item.id} style={{ marginBottom: 4 }}>
          <div className="r-item-name">{item.name}</div>

          <div className="r-row r-item-details">
            <span>
              {item.qty} x {money(item.price)}
            </span>
            <span>{money(lineTotal(item))}</span>
          </div>
        </div>
      ))}

      <hr className="r-sep-solid" />

      <div className="r-row r-total">
        <span>TOTAL</span>
        <span>{money(totals.total)}</span>
      </div>

      <hr className="r-sep-solid" />

      <div className="r-center">
        <div>
          Items: {totals.lines} | Qty: {totals.itemCount}
        </div>
        <div className="r-bold" style={{ marginTop: 4 }}>
          {shop.thanks}
        </div>
      </div>
    </div>
  );
}
