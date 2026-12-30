import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { PublicUserRecord, TransactionRecord } from "../data/storage";
import type { Translations } from "../i18n/translations";

interface AdminDashboardPageProps {
  t: Translations;
  isAdmin: boolean;
  users: PublicUserRecord[];
  transactions: TransactionRecord[];
}

export function AdminDashboardPage({
  t,
  isAdmin,
  users,
  transactions,
}: AdminDashboardPageProps) {
  if (!isAdmin) {
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-4 text-sm text-red-900"
      >
        <ShieldAlert className="w-5 h-5 text-red-700 shrink-0" />
        <p>{t.admin.accessDenied}</p>
      </div>
    );
  }

  const totalValue = transactions.reduce((sum, tx) => sum + tx.totalAmount, 0);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#174d2b]">{t.admin.title}</h2>

      <div className="flex items-center gap-2.5 rounded-xl bg-[#e7f5ea] border border-[#bce0c3] px-4 py-3 text-sm text-[#144f2c]">
        <CheckCircle2 className="w-4 h-4 text-[#176236] shrink-0" />
        <span>{t.admin.loggedInBanner}</span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-[#5c7465]">
            {t.admin.registeredUsers}
          </p>
          <p className="text-3xl font-bold text-[#176236] tabular-nums">
            {users.length}
          </p>
        </div>

        <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-[#5c7465]">
            {t.admin.transactions}
          </p>
          <p className="text-3xl font-bold text-[#176236] tabular-nums">
            {transactions.length}
          </p>
        </div>

        <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
          <p className="text-xs font-medium text-[#5c7465]">
            {t.admin.totalValue}
          </p>
          <p className="text-3xl font-bold text-[#176236] tabular-nums">
            ₹{totalValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.admin.usersTableHeading}
        </h3>
        {users.length === 0 ? (
          <div className="rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-4 text-sm text-[#2f4d3a]">
            {t.admin.noUsers}
          </div>
        ) : (
          <div className="bg-white border border-[#dce9df] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.admin.colId}</th>
                  <th className="px-4 py-3 font-semibold">
                    {t.admin.colUsername}
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    {t.admin.colCreatedAt}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2ed]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[#f8fbf9]">
                    <td className="px-4 py-2.5 tabular-nums">{user.id}</td>
                    <td className="px-4 py-2.5 font-medium text-[#174d2b]">
                      {user.username}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-xs text-[#546b5c]">
                      {user.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Transactions Table */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.admin.allTransactionsHeading}
        </h3>
        {transactions.length === 0 ? (
          <div className="rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-4 text-sm text-[#2f4d3a]">
            {t.admin.noTransactions}
          </div>
        ) : (
          <div className="bg-white border border-[#dce9df] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.admin.colId}</th>
                  <th className="px-4 py-3 font-semibold">
                    {t.admin.colUsername}
                  </th>
                  <th className="px-4 py-3 font-semibold">{t.cart.colItem}</th>
                  <th className="px-4 py-3 font-semibold text-right">
                    {t.cart.colQty}
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">
                    {t.cart.colUnitPrice}
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">
                    {t.admin.colTotalAmount}
                  </th>
                  <th className="px-4 py-3 font-semibold">{t.admin.colDate}</th>
                  <th className="px-4 py-3 font-semibold">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2ed]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#f8fbf9]">
                    <td className="px-4 py-2.5 tabular-nums">{tx.id}</td>
                    <td className="px-4 py-2.5 font-medium text-[#174d2b] whitespace-nowrap">
                      {tx.username}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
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
        )}
      </section>
    </div>
  );
}
