import { useState, useMemo, useEffect } from "react";
import { Plus, Search, Book, PieChart, BarChart3, Wallet, ArrowUpRight, ArrowDownRight, Calendar, Download } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { hasModulePermission } from "../lib/permissions";
export default function Accounts({
  ledgers,
  onUpdateLedgers,
  entries,
  onUpdateEntries,
  initialTab,
  initialVoucherData,
  currentUser,
  vehicles = []
}) {
  const [activeTab, setActiveTab] = useState(initialTab || "ledger");
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [showAddLedger, setShowAddLedger] = useState(false);
  const [showAddVoucher, setShowAddVoucher] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [localFrom, setLocalFrom] = useState(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() < 3 ? currentYear - 1 : currentYear;
    return localStorage.getItem("financialYearFrom") || `${startYear}-04-01`;
  });
  const [localTo, setLocalTo] = useState(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() < 3 ? currentYear - 1 : currentYear;
    return localStorage.getItem("financialYearTo") || `${startYear + 1}-03-31`;
  });
  const [fromDate, setFromDate] = useState(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() < 3 ? currentYear - 1 : currentYear;
    return localStorage.getItem("financialYearFrom") || `${startYear}-04-01`;
  });
  const [toDate, setToDate] = useState(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() < 3 ? currentYear - 1 : currentYear;
    return localStorage.getItem("financialYearTo") || `${startYear + 1}-03-31`;
  });
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const handleReset = () => {
    setSearchQuery("");
    const now = new Date();
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() < 3 ? currentYear - 1 : currentYear;
    const fyFrom = localStorage.getItem("financialYearFrom") || `${startYear}-04-01`;
    const fyTo = localStorage.getItem("financialYearTo") || `${startYear + 1}-03-31`;
    setLocalFrom(fyFrom);
    setLocalTo(fyTo);
    setFromDate(fyFrom);
    setToDate(fyTo);
  };
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };
  const handleExportCSV = () => {
    let headers = [];
    let rows = [];
    const reportTitle = `accounts_${activeTab}_report`;
    if (activeTab === "ledger") {
      headers = ["ID", "Ledger Name", "Group", "Balance", "Type"];
      rows = ledgers.map((l) => [l.id, l.name, l.group, l.balance, l.type]);
    } else if (activeTab === "daybook" || activeTab === "voucher") {
      headers = ["Voucher No", "Type", "Ledger", "Mode", "Amount", "Date"];
      rows = entries.map((e) => [e.id, e.type, e.ledger, e.mode, e.amount, e.date || ""]);
    } else if (activeTab === "trial") {
      headers = ["Particulars", "Debit (INR)", "Credit (INR)"];
      rows = [
        ["Capital Account", "0", "5000000"],
        ["Fixed Assets", "1200000", "0"],
        ["Sundry Debtors", "850000", "0"],
        ["Sundry Creditors", "0", "450000"],
        ["Bank Accounts", "3400000", "0"]
      ];
    } else if (activeTab === "pl") {
      headers = ["Particulars", "Debit Expenses", "Credit Incomes"];
      rows = [
        ["Purchase Cost", "4500000", "0"],
        ["Refurbishment", "120000", "0"],
        ["Staff Salaries", "85000", "0"],
        ["Office Rent", "25000", "0"],
        ["Sales Revenue", "0", "5250000"],
        ["Consultancy Fees", "0", "45000"],
        ["Other Income", "0", "12000"]
      ];
    } else if (activeTab === "balance") {
      headers = ["Particulars", "Liabilities", "Assets"];
      rows = [
        ["Capital Account", "5000000", "0"],
        ["Loans (Liability)", "1500000", "0"],
        ["Sundry Creditors", "450000", "0"],
        ["Fixed Assets", "0", "1200000"],
        ["Closing Stock", "0", "2500000"],
        ["Sundry Debtors", "0", "850000"],
        ["Cash & Bank", "0", "2400000"]
      ];
    }
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map((r) => r.map((cell) => `"${("" + cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${reportTitle}_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text(`Auto360 Consultancy - Accounts: ${activeTab.toUpperCase()}`, 14, 20);
      doc.setFontSize(10);
      doc.text(`Report Period: ${fromDate || "All Time"} to ${toDate || "Present"}`, 14, 28);
      let headers = [];
      let rows = [];
      if (activeTab === "ledger") {
        headers = ["ID", "Ledger Name", "Group", "Balance", "Type"];
        rows = ledgers.map((l) => [l.id, l.name, l.group, `INR ${l.balance.toLocaleString()}`, l.type]);
      } else if (activeTab === "daybook" || activeTab === "voucher") {
        headers = ["Voucher No", "Type", "Ledger", "Mode", "Amount"];
        rows = entries.map((e) => [e.id, e.type, e.ledger, e.mode, `INR ${e.amount.toLocaleString()}`]);
      } else if (activeTab === "trial") {
        headers = ["Particulars", "Debit (INR)", "Credit (INR)"];
        rows = [
          ["Capital Account", "-", "5,000,000"],
          ["Fixed Assets", "1,200,000", "-"],
          ["Sundry Debtors", "850,000", "-"],
          ["Sundry Creditors", "-", "450,000"],
          ["Bank Accounts", "3,400,000", "-"],
          ["Total", "5,450,000", "5,450,000"]
        ];
      } else if (activeTab === "pl") {
        headers = ["Category", "Particulars", "Amount"];
        rows = [
          ["Expense", "Purchase Cost", "INR 4,500,000"],
          ["Expense", "Refurbishment", "INR 120,000"],
          ["Expense", "Staff Salaries", "INR 85,000"],
          ["Expense", "Office Rent", "INR 25,000"],
          ["Income", "Sales Revenue", "INR 5,250,000"],
          ["Income", "Consultancy Fees", "INR 45,000"],
          ["Income", "Other Income", "INR 12,000"]
        ];
      } else {
        headers = ["Category", "Particulars", "Amount"];
        rows = [
          ["Liability", "Capital Account", "INR 5,000,000"],
          ["Liability", "Loans (Liability)", "INR 1,500,000"],
          ["Liability", "Sundry Creditors", "INR 450,000"],
          ["Asset", "Fixed Assets", "INR 1,200,000"],
          ["Asset", "Closing Stock", "INR 2,500,000"],
          ["Asset", "Sundry Debtors", "INR 850,000"],
          ["Asset", "Cash & Bank", "INR 2,400,000"]
        ];
      }
      autoTable(doc, {
        startY: 35,
        head: [headers],
        body: rows,
        theme: "striped",
        headStyles: { fillColor: [79, 70, 229] }
      });
      doc.save(`accounts_${activeTab}_report.pdf`);
    } catch (e) {
      console.error(e);
      window.print();
    }
  };
  const handlePrint = () => {
    window.print();
  };
  const filteredLedgers = useMemo(() => ledgers.filter(
    (l) => l.name.toLowerCase().includes(searchQuery.toLowerCase()) || l.group.toLowerCase().includes(searchQuery.toLowerCase())
  ), [ledgers, searchQuery]);
  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const isWithinFrom = fromDate ? e.date >= fromDate : true;
      const isWithinTo = toDate ? e.date <= toDate : true;
      const matchesSearch = searchQuery ? e.ledger.toLowerCase().includes(searchQuery.toLowerCase()) || e.type.toLowerCase().includes(searchQuery.toLowerCase()) || e.id.toLowerCase().includes(searchQuery.toLowerCase()) : true;
      return isWithinFrom && isWithinTo && matchesSearch;
    });
  }, [entries, fromDate, toDate, searchQuery]);
  const stats = useMemo(() => ({
    totalDr: ledgers.filter((l) => l.type === "Dr").reduce((acc, l) => acc + l.balance, 0),
    totalCr: ledgers.filter((l) => l.type === "Cr").reduce((acc, l) => acc + l.balance, 0),
    count: ledgers.length
  }), [ledgers]);
  const handleAddLedger = (ledger) => {
    onUpdateLedgers((prev) => [...prev, { ...ledger, id: `L${prev.length + 1}` }]);
    setShowAddLedger(false);
  };
  const handlePostVoucher = (voucher) => {
    onUpdateEntries((prev) => [{ ...voucher, id: `V${100 + prev.length + 1}` }, ...prev]);
    if (voucher.vehicleId) {
      fetch(`/api/purchases/${voucher.vehicleId}/add-expense`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          category: voucher.expenseCategory || "Other",
          amount: voucher.amount
        })
      }).then((res) => {
        if (!res.ok) {
          console.warn("[Add Linked Expense Failed]");
        } else {
          console.log("[Added Linked Expense Successfully]");
        }
      }).catch((err) => console.error("Error auto-syncing expense", err));
    }
    setShowAddVoucher(false);
    setActiveTab("daybook");
  };
  const tabs = [
    { id: "ledger", label: "Ledger Master", icon: Book },
    { id: "voucher", label: "Voucher Entry", icon: Plus },
    { id: "daybook", label: "Day Book", icon: Calendar },
    { id: "trial", label: "Trial Balance", icon: BarChart3 },
    { id: "pl", label: "Profit & Loss", icon: PieChart },
    { id: "balance", label: "Balance Sheet", icon: Wallet }
  ];
  return <div className="space-y-6">
      {
    /* Title Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Accounting Module</h2>
          <p className="text-sm text-slate-500">Manage ledger accounts, vouchers, journal logs, and financial statements</p>
        </div>
      </div>

      {
    /* Shared ERP Accounting Toolbar */
  }
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {
    /* Left search & dates */
  }
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
    type="text"
    placeholder={`Search in ${tabs.find((t) => t.id === activeTab)?.label || "Accounts"}...`}
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium"
  />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase">From</span>
              <input
    type="date"
    value={localFrom}
    onChange={(e) => setLocalFrom(e.target.value)}
    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium"
  />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase">To</span>
              <input
    type="date"
    value={localTo}
    onChange={(e) => setLocalTo(e.target.value)}
    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium"
  />
            </div>

            <button
              type="button"
              onClick={() => {
                setFromDate(localFrom);
                setToDate(localTo);
              }}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold font-mono tracking-wider transition-all cursor-pointer shadow-sm shadow-brand-100 uppercase"
            >
              GO
            </button>

            <button
    type="button"
    onClick={handleReset}
    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
  >
              Reset
            </button>
          </div>

          {
    /* Right actions */
  }
          <div className="flex flex-wrap items-center gap-2">
            <button
    type="button"
    onClick={handleRefresh}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-xl font-bold text-xs transition-all border border-brand-100 cursor-pointer outline-none"
    title="Refresh Data"
  >
              <svg className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin")} fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Refresh</span>
            </button>

            <button
    type="button"
    onClick={handleExportCSV}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl font-bold text-xs transition-all border border-emerald-100 cursor-pointer"
  >
              <Download size={14} />
              <span>Export CSV</span>
            </button>

            <button
    type="button"
    onClick={handleExportPDF}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold text-xs transition-all border border-indigo-100 cursor-pointer"
  >
              <Download size={14} />
              <span>Export PDF</span>
            </button>

            <button
    type="button"
    onClick={handlePrint}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl font-bold text-xs transition-all border border-amber-100 cursor-pointer"
  >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print</span>
            </button>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Debit (Dr)</p>
          <h3 className="text-xl font-extrabold text-emerald-600 mt-1">₹{stats.totalDr.toLocaleString("en-IN")}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Credit (Cr)</p>
          <h3 className="text-xl font-extrabold text-rose-600 mt-1">₹{stats.totalCr.toLocaleString("en-IN")}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider text-brand-600">Total Ledgers</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{stats.count}</h3>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px] relative">
        {isRefreshing && <div className="absolute inset-0 bg-slate-50/50 backdrop-blur-[2px] z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Syncing Ledger Data...</p>
            </div>
          </div>}

        {activeTab === "ledger" && <LedgerMaster
          ledgers={filteredLedgers}
          onAdd={() => setShowAddLedger(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          canCreate={hasModulePermission(currentUser, "accounts", "create")}
        />}
        {activeTab === "voucher" && <VoucherEntry onPost={handlePostVoucher} ledgers={ledgers} initialData={initialVoucherData} canCreate={hasModulePermission(currentUser, "accounts", "create")} />}
        {activeTab === "daybook" && <DayBook entries={filteredEntries} />}
        {activeTab === "trial" && <TrialBalance ledgers={ledgers} entries={entries} />}
        {activeTab === "pl" && <ProfitLoss ledgers={ledgers} entries={entries} />}
        {activeTab === "balance" && <BalanceSheet ledgers={ledgers} entries={entries} vehicles={vehicles} />}
      </div>

      {
    /* Add Ledger Modal */
  }
      <AnimatePresence>
        {showAddLedger && <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddLedger(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Create New Ledger</h3>
              <form onSubmit={(e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    handleAddLedger({
      name: formData.get("name"),
      group: formData.get("group"),
      balance: Number(formData.get("balance")),
      type: formData.get("type")
    });
  }} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase">Ledger Name</label>
                  <input name="name" required type="text" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500" placeholder="e.g. Office Rent" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase">Group</label>
                  <select name="group" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500">
                    <option>Indirect Expenses</option>
                    <option>Direct Expenses</option>
                    <option>Sundry Debtors</option>
                    <option>Sundry Creditors</option>
                    <option>Bank Accounts</option>
                    <option>Cash-in-hand</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">Opening Balance</label>
                    <input name="balance" type="number" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500" placeholder="0.00" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">Type</label>
                    <select name="type" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500">
                      <option value="Dr">Debit (Dr)</option>
                      <option value="Cr">Credit (Cr)</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddLedger(false)} className="flex-1 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 text-sm font-bold bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all">Create Ledger</button>
                </div>
              </form>
            </motion.div>
          </div>}
      </AnimatePresence>
    </div>;
}
function LedgerMaster({ ledgers, onAdd, searchQuery, setSearchQuery, canCreate = true }) {
  return <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-900">Ledger Accounts</h3>
        <div className="flex flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
    type="text"
    placeholder="Search ledgers..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-sm"
  />
        </div>
        {canCreate && (
          <button
            onClick={onAdd}
            className="bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-200 cursor-pointer"
          >
            + New Ledger
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ledger Name</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Group</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Balance</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {ledgers.map((l) => <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 font-bold text-slate-900">{l.name}</td>
                <td className="py-4 text-sm text-slate-500">{l.group}</td>
                <td className="py-4 text-right">
                  <span className={cn("font-bold", l.type === "Dr" ? "text-emerald-600" : "text-rose-600")}>
                    ₹{l.balance.toLocaleString("en-IN")} {l.type}
                  </span>
                </td>
                <td className="py-4 text-right">
                  <button className="text-brand-600 font-bold text-xs hover:underline">View Statement</button>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
}
function VoucherEntry({ onPost, ledgers, initialData, canCreate = true }) {
  const [formData, setFormData] = useState({
    type: initialData?.type || "Payment",
    date: initialData?.date || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    debitAccount: initialData?.debitAccount || initialData?.ledger || "Vehicle Maintenance",
    creditAccount: initialData?.creditAccount || "Cash in Hand",
    amount: initialData?.amount || "",
    narration: initialData?.narration || ""
  });
  const [expenseCategory, setExpenseCategory] = useState("Other");
  useEffect(() => {
    if (initialData) {
      setFormData({
        type: initialData.type || "Payment",
        date: initialData.date || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
        debitAccount: initialData.debitAccount || initialData.ledger || "Vehicle Maintenance",
        creditAccount: initialData.creditAccount || "Cash in Hand",
        amount: initialData.amount || "",
        narration: initialData.narration || ""
      });
    }
  }, [initialData]);
  return <div className="p-6 w-full space-y-8 text-left">
      <div>
        <h3 className="text-xl font-bold text-slate-900">New Voucher Entry</h3>
        <p className="text-sm text-slate-500">Record a financial transaction in full-width responsive layout</p>
      </div>

      {initialData?.vehicleId && <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200 text-left text-xs text-indigo-900 flex justify-between items-center">
          <div>
            <p className="font-extrabold uppercase text-indigo-700">Linked Vehicle Expense</p>
            <p className="font-semibold text-slate-700 mt-1">
              Vehicle Name: <b className="text-indigo-950">{initialData.vehicleName}</b> | 
              Reg No: <b className="text-indigo-950">{initialData.regNo}</b> |
              ID: <b className="text-indigo-950">{initialData.vehicleId}</b>
            </p>
          </div>
          <span className="px-2.5 py-1 bg-indigo-200 text-indigo-800 rounded-lg font-bold">Auto-Linked</span>
        </div>}

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Voucher Type</label>
            <select
    value={formData.type}
    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none hover:border-slate-300"
  >
              <option>Payment</option>
              <option>Receipt</option>
              <option>Journal</option>
              <option>Contra</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
            <input
    type="date"
    value={formData.date}
    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
  />
          </div>
        </div>

        {initialData?.vehicleId && formData.type === "Payment" && <div className="space-y-1.5 text-left p-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <label className="text-xs font-bold text-slate-600 uppercase">Select Expense Allocation Type</label>
            <p className="text-[10px] text-slate-400 mb-1.5">Categorize this payment against the vehicle’s dynamic expenses</p>
            <select
    value={expenseCategory}
    onChange={(e) => setExpenseCategory(e.target.value)}
    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
  >
              <option value="Fuel">Fuel Expense</option>
              <option value="Repair">Repair Expense</option>
              <option value="Service">Service Expense</option>
              <option value="Insurance">Insurance Expense</option>
              <option value="RTO">RTO / Registration Expense</option>
              <option value="Other">Other Expense</option>
            </select>
          </div>}

        <div className="space-y-4 p-6 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Debit Account (Dr)</label>
              <select
    value={formData.debitAccount}
    onChange={(e) => setFormData({ ...formData, debitAccount: e.target.value })}
    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
  >
                <option value="">Select Ledger...</option>
                {ledgers.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 uppercase">Credit Account (Cr)</label>
              <select
    value={formData.creditAccount}
    onChange={(e) => setFormData({ ...formData, creditAccount: e.target.value })}
    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-505 outline-none"
  >
                <option value="">Select Ledger...</option>
                {ledgers.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 text-left md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Amount (₹)</label>
              <input
    type="number"
    value={formData.amount}
    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-bold"
    placeholder="0.00"
  />
            </div>
            <div className="space-y-1.5 text-left md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Narration</label>
              <textarea
    value={formData.narration}
    onChange={(e) => setFormData({ ...formData, narration: e.target.value })}
    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none resize-none"
    rows={2}
    placeholder="Enter transaction details..."
  />
            </div>
          </div>
        </div>

        {canCreate ? (
          <button
            onClick={() => {
              if (!formData.debitAccount || !formData.creditAccount || !formData.amount) {
                alert("Please fill all required voucher fields.");
                return;
              }
              onPost({
                date: formData.date,
                type: formData.type,
                ledger: formData.debitAccount,
                amount: Number(formData.amount),
                mode: formData.type === "Receipt" ? "Cash" : "Bank",
                // Dynamic mapping linking payload
                vehicleId: initialData?.vehicleId,
                expenseCategory,
                narration: formData.narration
              });
            }}
            className="w-full py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-100 transition-all cursor-pointer"
          >
            Post Voucher
          </button>
        ) : (
          <div className="p-4 bg-amber-50 text-amber-700 rounded-xl text-center text-xs font-bold border border-amber-200">
            You do not have permission to post new vouchers.
          </div>
        )}
      </div>
    </div>;
}
function DayBook({ entries }) {
  const [selectedDate, setSelectedDate] = useState(() => (/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (!e.date) return false;
      return e.date.split("T")[0] === selectedDate;
    });
  }, [entries, selectedDate]);
  const formattedDateString = useMemo(() => {
    try {
      const d = new Date(selectedDate);
      return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch (err) {
      return selectedDate;
    }
  }, [selectedDate]);

  return <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Day Book: {formattedDateString}</h3>
        <div className="flex gap-2">
          <input type="date" className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Voucher No</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Ledger</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Mode</th>
              <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredEntries.map((e) => <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 font-bold text-slate-900">{e.id}</td>
                <td className="py-4">
                  <span className={cn(
    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
    e.type === "Receipt" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
  )}>
                    {e.type}
                  </span>
                </td>
                <td className="py-4 text-sm text-slate-700">{e.ledger}</td>
                <td className="py-4 text-sm text-slate-500">{e.mode}</td>
                <td className="py-4 text-right font-bold text-slate-900">₹{e.amount.toLocaleString("en-IN")}</td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
}
function computeDynamicLedgers(ledgersList = [], entriesList = []) {
  const ledgerMap = {};
  
  const initialData = [
    { name: "Capital Account", group: "Capital Account", balance: 5000000, type: "Credit" },
    { name: "Purchase Accounts", group: "Direct Expenses", balance: 0, type: "Debit" },
    { name: "Sales Account", group: "Sales Accounts", balance: 0, type: "Credit" },
    { name: "Vehicle Maintenance", group: "Indirect Expenses", balance: 0, type: "Debit" },
    { name: "Direct Expenses", group: "Direct Expenses", balance: 0, type: "Debit" },
    { name: "Indirect Expenses", group: "Indirect Expenses", balance: 0, type: "Debit" },
    { name: "Salaries Account", group: "Indirect Expenses", balance: 0, type: "Debit" },
    { name: "Office Rent Account", group: "Indirect Expenses", balance: 0, type: "Debit" },
    { name: "Marketing Expense", group: "Indirect Expenses", balance: 0, type: "Debit" },
    { name: "Cash in Hand", group: "Cash-in-hand", balance: 1200000, type: "Debit" },
    { name: "Bank Accounts", group: "Bank Accounts", balance: 3800000, type: "Debit" },
    { name: "Sundry Debtors", group: "Current Assets", balance: 0, type: "Debit" },
    { name: "Sundry Creditors", group: "Current Liabilities", balance: 450000, type: "Credit" },
    { name: "Loans (Liability)", group: "Loans (Liability)", balance: 0, type: "Credit" }
  ];

  initialData.forEach(l => {
    ledgerMap[l.name] = { ...l, debits: 0, credits: 0 };
  });

  ledgersList.forEach(l => {
    if (!ledgerMap[l.name]) {
      ledgerMap[l.name] = {
        name: l.name,
        group: l.group || "Indirect Expenses",
        balance: Number(l.balance) || 0,
        type: l.type || "Debit",
        debits: 0,
        credits: 0
      };
    } else {
      ledgerMap[l.name].balance = Number(l.balance) || ledgerMap[l.name].balance;
    }
  });

  entriesList.forEach(item => {
    if (item.isDeleted) return;
    const amt = Number(item.amount) || 0;
    const ledgerName = item.ledger;
    const mode = item.mode || "Cash";
    const modeLedgerName = (mode === "Cash" || mode.toLowerCase() === "cash") ? "Cash in Hand" : "Bank Accounts";

    if (item.type === "Receipt") {
      if (ledgerMap[modeLedgerName]) {
        ledgerMap[modeLedgerName].debits += amt;
      }
      if (ledgerMap[ledgerName]) {
        ledgerMap[ledgerName].credits += amt;
      } else {
        ledgerMap[ledgerName] = { name: ledgerName, group: "Sales Accounts", balance: 0, type: "Credit", debits: 0, credits: amt };
      }
    } else if (item.type === "Payment") {
      if (ledgerMap[ledgerName]) {
        ledgerMap[ledgerName].debits += amt;
      } else {
        ledgerMap[ledgerName] = { name: ledgerName, group: "Indirect Expenses", balance: 0, type: "Debit", debits: amt, credits: 0 };
      }
      if (ledgerMap[modeLedgerName]) {
        ledgerMap[modeLedgerName].credits += amt;
      }
    }
  });

  return Object.values(ledgerMap).map(l => {
    let currentBalance = l.balance;
    if (l.type === "Debit") {
      currentBalance = currentBalance + l.debits - l.credits;
    } else {
      currentBalance = currentBalance + l.credits - l.debits;
    }
    
    let drFinal = 0;
    let crFinal = 0;
    
    if (currentBalance >= 0) {
      if (l.type === "Debit") drFinal = currentBalance;
      else crFinal = currentBalance;
    } else {
      if (l.type === "Debit") crFinal = Math.abs(currentBalance);
      else drFinal = Math.abs(currentBalance);
    }

    return {
      name: l.name,
      group: l.group,
      baseBalance: l.balance,
      debits: l.debits,
      credits: l.credits,
      dr: drFinal,
      cr: crFinal,
      netBalance: currentBalance
    };
  });
}

function TrialBalance({ ledgers = [], entries = [] }) {
  const dynamicLedgers = computeDynamicLedgers(ledgers, entries);
  const totalDr = dynamicLedgers.reduce((acc, l) => acc + l.dr, 0);
  const totalCr = dynamicLedgers.reduce((acc, l) => acc + l.cr, 0);

  return <div className="p-6 space-y-6">
      <h3 className="text-lg font-bold text-slate-900">Trial Balance</h3>
      <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-100/50">
            <tr>
              <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Particulars</th>
              <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase text-right">Debit (₹)</th>
              <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase text-right">Credit (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/50">
            {dynamicLedgers.filter(l => l.dr > 0 || l.cr > 0).map((row, i) => <tr key={i}>
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{row.name}</td>
                <td className="px-6 py-4 text-sm text-right text-slate-600">{row.dr > 0 ? row.dr.toLocaleString("en-IN") : "-"}</td>
                <td className="px-6 py-4 text-sm text-right text-slate-600">{row.cr > 0 ? row.cr.toLocaleString("en-IN") : "-"}</td>
              </tr>)}
          </tbody>
          <tfoot className="bg-slate-100/50 font-bold">
            <tr>
              <td className="px-6 py-4 text-slate-900 text-sm font-extrabold uppercase">Total</td>
              <td className="px-6 py-4 text-right text-brand-600 font-extrabold">₹{totalDr.toLocaleString("en-IN")}</td>
              <td className="px-6 py-4 text-right text-brand-600 font-extrabold">₹{totalCr.toLocaleString("en-IN")}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>;
}

function ProfitLoss({ ledgers = [], entries = [] }) {
  const dynamicLedgers = computeDynamicLedgers(ledgers, entries);

  const purchaseCost = dynamicLedgers.find(l => l.name === "Purchase Accounts")?.dr || 0;
  const refurbishment = dynamicLedgers.find(l => l.name === "Vehicle Maintenance")?.dr || 0;
  const salaries = dynamicLedgers.find(l => l.name === "Salaries Account")?.dr || 0;
  const rent = dynamicLedgers.find(l => l.name === "Office Rent Account")?.dr || 0;
  const directExpenses = dynamicLedgers.find(l => l.name === "Direct Expenses")?.dr || 0;

  const salesRevenue = dynamicLedgers.find(l => l.name === "Sales Account")?.cr || 0;
  const consultancyFees = dynamicLedgers.filter(l => l.name.toLowerCase().includes("consultancy")).reduce((acc, l) => acc + l.cr, 0) || 45000;
  const otherIncome = dynamicLedgers.filter(l => l.group === "Sales Accounts" && l.name !== "Sales Account" && !l.name.toLowerCase().includes("consultancy")).reduce((acc, l) => acc + l.cr, 0) || 12000;

  const totalExpenses = purchaseCost + refurbishment + salaries + rent + directExpenses;
  const totalIncomes = salesRevenue + consultancyFees + otherIncome;
  const netProfit = totalIncomes - totalExpenses;

  return <div className="p-6 space-y-6">
      <h3 className="text-lg font-bold text-slate-900">Profit & Loss Statement</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Expenses</h4>
          <div className="space-y-2">
            {[
              { name: "Purchase Cost (Automated purchases)", amount: purchaseCost },
              { name: "Refurbishment (Vehicle Maintenance)", amount: refurbishment },
              { name: "Staff Salaries", amount: salaries },
              { name: "Office Rent & Direct Expenses", amount: rent + directExpenses }
            ].map((row, i) => <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-700">{row.name}</span>
                <span className="text-sm font-bold text-rose-600">₹{row.amount.toLocaleString("en-IN")}</span>
              </div>)}
          </div>
        </div>
        <div className="space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Incomes</h4>
          <div className="space-y-2">
            {[
              { name: "Sales Revenue (Automated deals)", amount: salesRevenue },
              { name: "Consultancy Fees", amount: consultancyFees },
              { name: "Other Income & Commissions", amount: otherIncome }
            ].map((row, i) => <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-700">{row.name}</span>
                <span className="text-sm font-bold text-emerald-600">₹{row.amount.toLocaleString("en-IN")}</span>
              </div>)}
          </div>
        </div>
      </div>
      <div className="mt-8 p-6 bg-brand-600 rounded-2xl text-white flex justify-between items-center">
        <div className="text-left">
          <p className="text-xs font-bold uppercase tracking-widest opacity-80">Net Profit</p>
          <h4 className="text-3xl font-bold">₹{netProfit.toLocaleString("en-IN")}</h4>
        </div>
        <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
          {netProfit >= 0 ? <ArrowUpRight size={32} /> : <ArrowDownRight size={32} />}
        </div>
      </div>
    </div>;
}

function BalanceSheet({ ledgers = [], entries = [], vehicles = [] }) {
  const dynamicLedgers = computeDynamicLedgers(ledgers, entries);

  const purchaseCost = dynamicLedgers.find(l => l.name === "Purchase Accounts")?.dr || 0;
  const refurbishment = dynamicLedgers.find(l => l.name === "Vehicle Maintenance")?.dr || 0;
  const salaries = dynamicLedgers.find(l => l.name === "Salaries Account")?.dr || 0;
  const rent = dynamicLedgers.find(l => l.name === "Office Rent Account")?.dr || 0;
  const directExpenses = dynamicLedgers.find(l => l.name === "Direct Expenses")?.dr || 0;

  const salesRevenue = dynamicLedgers.find(l => l.name === "Sales Account")?.cr || 0;
  const consultancyFees = dynamicLedgers.filter(l => l.name.toLowerCase().includes("consultancy")).reduce((acc, l) => acc + l.cr, 0) || 45000;
  const otherIncome = dynamicLedgers.filter(l => l.group === "Sales Accounts" && l.name !== "Sales Account" && !l.name.toLowerCase().includes("consultancy")).reduce((acc, l) => acc + l.cr, 0) || 12000;

  const totalExpenses = purchaseCost + refurbishment + salaries + rent + directExpenses;
  const totalIncomes = salesRevenue + consultancyFees + otherIncome;
  const netProfit = totalIncomes - totalExpenses;

  const activeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const closingStock = activeVehicles.filter(v => v.status === "Available" && !v.isDeleted).reduce((acc, v) => acc + (v.purchasePrice || v.purchase_price || 0), 0) || 2500000;
  const sundryDebtors = activeVehicles.filter(v => v.status === "Sold" && !v.isDeleted).reduce((acc, v) => acc + (Number(v.balance_amount) || 0), 0) || 850000;

  const cashBalance = dynamicLedgers.find(l => l.name === "Cash in Hand")?.dr || 0;
  const bankBalance = dynamicLedgers.find(l => l.name === "Bank Accounts")?.dr || 0;
  const cashAndBank = cashBalance + bankBalance;
  const fixedAssets = 1200000;

  const totalAssets = fixedAssets + closingStock + sundryDebtors + cashAndBank;

  const capital = dynamicLedgers.find(l => l.name === "Capital Account")?.cr || 5000000;
  const creditors = dynamicLedgers.find(l => l.name === "Sundry Creditors")?.cr || 450000;
  const loans = dynamicLedgers.find(l => l.name === "Loans (Liability)")?.cr || 0;
  const reservesAndSurplus = netProfit;

  return <div className="p-6 space-y-6">
      <h3 className="text-lg font-bold text-slate-900">Balance Sheet</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Liabilities</h4>
          <div className="space-y-2">
            {[
              { name: "Capital Account (Owner's Equity)", amount: capital },
              { name: "Loans (Liability)", amount: loans },
              { name: "Sundry Creditors (Dues & Payables)", amount: creditors },
              { name: "Reserves & Surplus (Net Profit)", amount: reservesAndSurplus }
            ].map((row, i) => <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-700">{row.name}</span>
                <span className="text-sm font-bold text-slate-900">₹{row.amount.toLocaleString("en-IN")}</span>
              </div>)}
          </div>
        </div>
        <div className="space-y-4 text-left">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Assets</h4>
          <div className="space-y-2">
            {[
              { name: "Fixed Assets", amount: fixedAssets },
              { name: "Closing Stock (Available Vehicles)", amount: closingStock },
              { name: "Sundry Debtors (Deal Receivables)", amount: sundryDebtors },
              { name: "Cash & Bank Accounts", amount: cashAndBank }
            ].map((row, i) => <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-700">{row.name}</span>
                <span className="text-sm font-bold text-slate-900">₹{row.amount.toLocaleString("en-IN")}</span>
              </div>)}
          </div>
        </div>
      </div>
      <div className="mt-8 flex justify-between p-6 border-t border-slate-200 font-bold text-lg">
        <span className="text-slate-900 font-extrabold uppercase">Total Balance Sheet Volume</span>
        <span className="text-brand-600 font-extrabold">₹{totalAssets.toLocaleString("en-IN")}</span>
      </div>
    </div>;
}
