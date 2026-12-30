import { useState, type FormEvent } from "react";
import { CheckCircle2, Info, Plus, Trash2 } from "lucide-react";
import type { CartItem, TransactionRecord } from "../data/storage";
import type { Translations } from "../i18n/translations";

interface CartTransactionsPageProps {
  t: Translations;
  cart: CartItem[];
  transactions: TransactionRecord[];
  onAddToCart: (item: {
    itemName: string;
    quantity: number;
    unitPrice: number;
  }) => void;
  onRemoveFromCart: (id: string) => void;
  onClearCart: () => void;
  onCompleteTransaction: () => void;
}

export function CartTransactionsPage({
  t,
  cart,
  transactions,
  onAddToCart,
  onRemoveFromCart,
  onClearCart,
  onCompleteTransaction,
}: CartTransactionsPageProps) {
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("100");
  const [formMessage, setFormMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  const grandTotal = cart.reduce((sum, item) => sum + item.total, 0);
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.totalAmount, 0);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    setFormMessage(null);
    setCheckoutMessage(null);

    if (!itemName.trim()) {
      setFormMessage({ type: "error", text: t.cart.errItemRequired });
      return;
    }

    const qty = parseFloat(quantity);
    const price = parseFloat(unitPrice);
    if (!Number.isFinite(qty) || qty < 0.1 || !Number.isFinite(price) || price < 0) {
      return;
    }

    onAddToCart({
      itemName: itemName.trim(),
      quantity: qty,
      unitPrice: price,
    });

    setItemName("");
    setQuantity("1");
    setUnitPrice("100");
    setFormMessage({ type: "success", text: t.cart.addedSuccess });
  }

  function handleCheckout() {
    onCompleteTransaction();
    setCheckoutMessage(t.cart.transactionSaved);
    setFormMessage(null);
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#174d2b]">{t.cart.title}</h2>

      <div className="flex items-start gap-3 rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#2a4a36]">
        <Info className="w-5 h-5 text-[#176236] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.cart.infoBanner}</p>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white border border-[#dce9df] rounded-2xl p-6 space-y-4"
      >
        <h3 className="text-base font-semibold text-[#174d2b]">
          {t.cart.addItemHeading}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label
              htmlFor="cart-item-name"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.cart.itemName}
            </label>
            <input
              id="cart-item-name"
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={t.cart.itemPlaceholder}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cart-qty"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.cart.quantity}
            </label>
            <input
              id="cart-qty"
              type="number"
              min={0.1}
              max={100000}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="cart-price"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.cart.unitPrice}
            </label>
            <input
              id="cart-price"
              type="number"
              min={0}
              max={10000000}
              step={10}
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
            />
          </div>
        </div>

        {formMessage && (
          <p
            role="alert"
            className={`text-sm rounded-lg px-3.5 py-2.5 border ${
              formMessage.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            {formMessage.text}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.cart.addButton}</span>
        </button>
      </form>

      {/* Cart */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.cart.yourCartHeading}
        </h3>

        {checkoutMessage && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{checkoutMessage}</span>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-4 text-sm text-[#2f4d3a]">
            {t.cart.emptyCart}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border border-[#dce9df] rounded-xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.cart.colItem}</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t.cart.colQty}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t.cart.colUnitPrice}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      {t.cart.colTotal}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      <span className="sr-only">{t.cart.remove}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebf2ed]">
                  {cart.map((item) => (
                    <tr key={item.id} className="hover:bg-[#f8fbf9]">
                      <td className="px-4 py-2.5 font-medium text-[#174d2b]">
                        {item.itemName}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        ₹{item.unitPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-medium">
                        ₹{item.total.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(item.id)}
                          aria-label={`${t.cart.remove} ${item.itemName}`}
                          className="text-[#698071] hover:text-red-700 cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#dce9df] rounded-xl p-5">
              <div>
                <p className="text-xs font-medium text-[#5c7465]">
                  {t.cart.grandTotal}
                </p>
                <p className="text-2xl font-bold text-[#176236] tabular-nums">
                  ₹{grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="inline-flex items-center gap-2 px-5 h-11 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white text-sm font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.cart.completeButton}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="inline-flex items-center gap-2 px-5 h-11 rounded-lg border border-[#d1e1d4] bg-white hover:bg-[#f2f8f3] text-[#355240] text-sm font-semibold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.cart.clearCartButton}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Transaction History */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.cart.historyHeading}
        </h3>

        {transactions.length === 0 ? (
          <div className="rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-4 text-sm text-[#2f4d3a]">
            {t.cart.noTransactions}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
                <p className="text-xs font-medium text-[#5c7465]">
                  {t.cart.totalTransactions}
                </p>
                <p className="text-2xl font-bold text-[#176236] tabular-nums">
                  {transactions.length}
                </p>
              </div>
              <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
                <p className="text-xs font-medium text-[#5c7465]">
                  {t.cart.totalAmount}
                </p>
                <p className="text-2xl font-bold text-[#176236] tabular-nums">
                  ₹{totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#dce9df] rounded-xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      {t.cart.colItem}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      {t.cart.colQty}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      {t.cart.colUnitPrice}
                    </th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      {t.cart.colTotal}
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      {t.common.date}
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      {t.common.status}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebf2ed]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#f8fbf9]">
                      <td className="px-4 py-2.5 font-medium text-[#174d2b] whitespace-nowrap">
                        {tx.itemName}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {tx.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        ₹{tx.unitPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-medium">
                        ₹{tx.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-xs text-[#546b5c] whitespace-nowrap">
                        {tx.transactionDate}
                      </td>
                      <td className="px-4 py-2.5 text-xs font-medium text-[#176236] whitespace-nowrap">
                        {t.common.completed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
