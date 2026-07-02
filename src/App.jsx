import { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  Package, TrendingUp, TrendingDown, Wallet, Plus, Trash2, LayoutDashboard,
  ShoppingCart, Receipt, Boxes, X, Loader2, LogOut, Lock, User, Users, Eye, EyeOff,
} from "lucide-react";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

const PAYMENT_METHODS = ["Efectivo", "Yape", "Plin", "Tarjeta", "Transferencia"];
const EXPENSE_CATEGORIES = ["Mercadería", "Alquiler", "Insumos", "Transporte", "Servicios", "Sueldos", "Otros"];
const PRODUCT_CATEGORIES = ["General", "Alimentos", "Ropa", "Accesorios", "Tecnología", "Hogar", "Otros"];

const DEFAULT_USERS = [
  { id: "u1", username: "smep23", password: "mep#123", role: "Administrador", canModify: true },
];

const PALETTE = {
  ink: "#1B2430",
  inkSoft: "#2B3648",
  parchment: "#F6F1E7",
  parchmentDark: "#EDE5D3",
  teal: "#1F6F5C",
  tealSoft: "#2F8E77",
  mustard: "#C9A227",
  brick: "#B33F3F",
  brickSoft: "#C96B5C",
  ink50: "#5B6472",
};

const PIE_COLORS = [PALETTE.teal, PALETTE.mustard, PALETTE.brick, PALETTE.ink50, PALETTE.brickSoft];

const currency = (n) =>
  "S/ " + (Number(n) || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const todayStr = () => new Date().toISOString().slice(0, 10);

const monthLabel = (dateStr) => {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("es-PE", { month: "short", year: "2-digit" });
};

function useStorage() {
  const [data, setData] = useState({ products: [], sales: [], expenses: [] });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("inventario-data", true);
        if (res && res.value) {
          setData(JSON.parse(res.value));
        }
      } catch (e) {
        // no existing data yet
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = async (next) => {
    setData(next);
    setSaving(true);
    try {
      await window.storage.set("inventario-data", JSON.stringify(next), true);
    } catch (e) {
      console.error("Error guardando datos", e);
    } finally {
      setSaving(false);
    }
  };

  return { data, persist, loaded, saving };
}

function useAuth() {
  const [status, setStatus] = useState("loading"); // loading | login | authenticated
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(DEFAULT_USERS);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("sm-users", true);
        if (res && res.value) {
          setUsers(JSON.parse(res.value));
        } else {
          await window.storage.set("sm-users", JSON.stringify(DEFAULT_USERS), true);
          setUsers(DEFAULT_USERS);
        }
      } catch (e) {
        setUsers(DEFAULT_USERS);
      } finally {
        setStatus("login");
      }
    })();
  }, []);

  const login = (user, pass) => {
    const match = users.find((u) => u.username === user && u.password === pass);
    if (match) {
      setCurrentUser(match);
      setStatus("authenticated");
      return true;
    }
    return false;
  };

  const logout = () => { setCurrentUser(null); setStatus("login"); };

  const addUser = async (newUser) => {
    const next = [...users, { id: uid(), ...newUser }];
    setUsers(next);
    try {
      await window.storage.set("sm-users", JSON.stringify(next), true);
    } catch (e) {
      console.error("Error guardando usuario", e);
    }
    return next;
  };

  const updateUserPassword = async (userId, newPassword) => {
    const next = users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u));
    setUsers(next);
    try {
      await window.storage.set("sm-users", JSON.stringify(next), true);
    } catch (e) {
      console.error("Error actualizando contraseña", e);
    }
    return next;
  };

  const deleteUser = async (userId) => {
    const next = users.filter((u) => u.id !== userId);
    setUsers(next);
    try {
      await window.storage.set("sm-users", JSON.stringify(next), true);
    } catch (e) {
      console.error("Error eliminando usuario", e);
    }
    return next;
  };

  return { status, currentUser, users, login, logout, addUser, updateUserPassword, deleteUser };
}

export default function App() {
  const auth = useAuth();

  if (auth.status === "loading") {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, background: PALETTE.parchment, fontFamily: "'Inter', sans-serif" }}>
        <style>{FONT_IMPORT}</style>
        <Loader2 className="animate-spin" color={PALETTE.teal} size={28} />
      </div>
    );
  }

  if (auth.status === "login") {
    return <AuthScreen onLogin={auth.login} />;
  }

  return <InventarioApp currentUser={auth.currentUser} users={auth.users} onAddUser={auth.addUser} onUpdatePassword={auth.updateUserPassword} onDeleteUser={auth.deleteUser} onLogout={auth.logout} />;
}

function AuthScreen({ onLogin }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = () => {
    setError("");
    if (!user.trim() || !pass) { setError("Completa usuario y contraseña."); return; }
    setBusy(true);
    const ok = onLogin(user.trim(), pass);
    setBusy(false);
    if (!ok) setError("Usuario o contraseña incorrectos.");
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") submit(); };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: PALETTE.ink, minHeight: 600, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <style>{`${FONT_IMPORT} input { font-family: 'Inter', sans-serif; }`}</style>
      <div style={{ width: 360, maxWidth: "100%", background: PALETTE.parchment, borderRadius: 14, padding: "32px 28px", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: PALETTE.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Lock size={16} color={PALETTE.mustard} />
          </div>
          <div className="zt-heading" style={{ fontSize: 20, fontWeight: 700 }}>SM Importaciones</div>
        </div>
        <p style={{ color: PALETTE.ink50, fontSize: 13, marginTop: 0, marginBottom: 22 }}>
          Ingresa tus credenciales para continuar.
        </p>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Usuario</label>
          <div style={{ position: "relative" }}>
            <User size={15} color={PALETTE.ink50} style={{ position: "absolute", left: 10, top: 12 }} />
            <input
              style={{ ...fieldStyle, paddingLeft: 32 }}
              value={user}
              onChange={(e) => setUser(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="usuario"
              autoFocus
            />
          </div>
        </div>

        <div style={{ marginBottom: 6 }}>
          <label style={labelStyle}>Contraseña</label>
          <div style={{ position: "relative" }}>
            <Lock size={15} color={PALETTE.ink50} style={{ position: "absolute", left: 10, top: 12 }} />
            <input
              style={{ ...fieldStyle, paddingLeft: 32 }}
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && <div style={{ color: PALETTE.brick, fontSize: 13, marginTop: 8, marginBottom: 4 }}>{error}</div>}

        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="zt-btn"
          style={{ width: "100%", marginTop: 14, background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "11px 0", fontWeight: 600, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}
        >
          {busy ? "Un momento…" : "Entrar"}
        </button>
      </div>
    </div>
  );
}

function InventarioApp({ currentUser, users, onAddUser, onUpdatePassword, onDeleteUser, onLogout }) {
  const { data, persist, loaded, saving } = useStorage();
  const { products, sales, expenses } = data;
  const [tab, setTab] = useState("dashboard");
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saleModal, setSaleModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);

  const addProduct = (p) => {
    const newProduct = { id: uid(), ...p };
    const newExpenses = [...expenses];
    if (Number(p.stock) > 0) {
      newExpenses.push({
        id: uid(),
        description: `Compra de mercadería: ${p.name}`,
        amount: Number(p.purchasePrice) * Number(p.stock),
        category: "Mercadería",
        paymentMethod: p.paymentMethod || PAYMENT_METHODS[0],
        date: todayStr(),
      });
    }
    persist({ ...data, products: [...products, newProduct], expenses: newExpenses });
  };

  const updateProduct = (id, p) => {
    const old = products.find((prod) => prod.id === id);
    const updatedProducts = products.map((prod) => (prod.id === id ? { ...prod, ...p } : prod));
    const newExpenses = [...expenses];
    if (old) {
      const stockDiff = Number(p.stock) - Number(old.stock);
      if (stockDiff > 0) {
        newExpenses.push({
          id: uid(),
          description: `Reposición de stock: ${p.name}`,
          amount: Number(p.purchasePrice) * stockDiff,
          category: "Mercadería",
          paymentMethod: p.paymentMethod || PAYMENT_METHODS[0],
          date: todayStr(),
        });
      }
    }
    persist({ ...data, products: updatedProducts, expenses: newExpenses });
  };

  const deleteProduct = (id) => persist({ ...data, products: products.filter((p) => p.id !== id) });

  const addSale = (s) => {
    const product = products.find((p) => p.id === s.productId);
    if (!product) return;
    const qty = Number(s.quantity);
    const unitPrice = Number(product.salePrice);
    const unitCost = Number(product.purchasePrice);
    const sale = {
      id: uid(),
      productId: product.id,
      productName: product.name,
      quantity: qty,
      unitPrice,
      unitCost,
      total: qty * unitPrice,
      profit: qty * (unitPrice - unitCost),
      paymentMethod: s.paymentMethod,
      date: s.date,
    };
    const updatedProducts = products.map((p) =>
      p.id === product.id ? { ...p, stock: Math.max(0, Number(p.stock) - qty) } : p
    );
    persist({ ...data, sales: [...sales, sale], products: updatedProducts });
  };

  const deleteSale = (id) => {
    const sale = sales.find((s) => s.id === id);
    if (!sale) return;
    const updatedProducts = products.map((p) =>
      p.id === sale.productId ? { ...p, stock: Number(p.stock) + Number(sale.quantity) } : p
    );
    persist({ ...data, sales: sales.filter((s) => s.id !== id), products: updatedProducts });
  };

  const addExpense = (e) => persist({ ...data, expenses: [...expenses, { id: uid(), ...e }] });
  const deleteExpense = (id) => persist({ ...data, expenses: expenses.filter((e) => e.id !== id) });

  const totals = useMemo(() => {
    const ingresos = sales.reduce((a, s) => a + s.total, 0);
    const egresos = expenses.reduce((a, e) => a + Number(e.amount), 0);
    const gananciaNeta = ingresos - egresos;
    const stockTotal = products.reduce((a, p) => a + Number(p.stock || 0), 0);
    return { ingresos, egresos, gananciaNeta, stockTotal };
  }, [sales, expenses, products]);

  const monthlyData = useMemo(() => {
    const map = {};
    sales.forEach((s) => {
      const key = s.date.slice(0, 7);
      if (!map[key]) map[key] = { key, label: monthLabel(s.date), ingresos: 0, egresos: 0 };
      map[key].ingresos += s.total;
    });
    expenses.forEach((e) => {
      const key = e.date.slice(0, 7);
      if (!map[key]) map[key] = { key, label: monthLabel(e.date), ingresos: 0, egresos: 0 };
      map[key].egresos += Number(e.amount);
    });
    return Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
  }, [sales, expenses]);

  const paymentData = useMemo(() => {
    const map = {};
    sales.forEach((s) => {
      map[s.paymentMethod] = (map[s.paymentMethod] || 0) + s.total;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [sales]);

  const topProducts = useMemo(() => {
    const map = {};
    sales.forEach((s) => {
      if (!map[s.productName]) map[s.productName] = { name: s.productName, ganancia: 0, ingresos: 0 };
      map[s.productName].ganancia += s.profit;
      map[s.productName].ingresos += s.total;
    });
    return Object.values(map).sort((a, b) => b.ganancia - a.ganancia).slice(0, 5);
  }, [sales]);

  if (!loaded) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, background: PALETTE.parchment }}>
        <Loader2 className="animate-spin" color={PALETTE.teal} size={28} />
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: PALETTE.parchment, minHeight: 600, color: PALETTE.ink, display: "flex" }}>
      <style>{`
        ${FONT_IMPORT}
        .zt-heading { font-family: 'Zilla Slab', serif; }
        .zt-mono { font-family: 'IBM Plex Mono', monospace; }
        .zt-tab { transition: background .15s ease, color .15s ease; cursor: pointer; }
        .zt-tab:hover { background: rgba(255,255,255,0.08); }
        .zt-btn { transition: transform .1s ease, box-shadow .1s ease; }
        .zt-btn:hover { transform: translateY(-1px); }
        .zt-row:hover { background: ${PALETTE.parchmentDark}; }
        .zt-card { position: relative; }
        .zt-card::before {
          content: "";
          position: absolute; top: 0; left: 18px;
          width: 10px; height: 10px; border-radius: 50%;
          background: ${PALETTE.parchment};
          transform: translateY(-50%);
          border: 2px solid ${PALETTE.ink};
        }
        input, select { font-family: 'Inter', sans-serif; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: ${PALETTE.ink50}; border-radius: 4px; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: 220, background: PALETTE.ink, color: "#fff", display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
        <div style={{ padding: "0 20px 24px", borderBottom: `1px solid ${PALETTE.inkSoft}` }}>
          <div className="zt-heading" style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.3 }}>SM Importaciones</div>
          <div style={{ fontSize: 11, color: "#9aa4b2", marginTop: 2 }}>
            {saving ? "Guardando…" : "Sincronizado"}
          </div>
        </div>
        <nav style={{ padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {[
            { id: "dashboard", label: "Panel", icon: LayoutDashboard },
            { id: "productos", label: "Productos", icon: Boxes },
            { id: "ventas", label: "Ventas", icon: ShoppingCart },
            { id: "gastos", label: "Gastos", icon: Receipt },
            { id: "usuarios", label: "Usuarios", icon: Users, adminOnly: true },
          ].filter((item) => !item.adminOnly || currentUser?.role === "Administrador").map(({ id, label, icon: Icon }) => (
            <div
              key={id}
              className="zt-tab"
              onClick={() => setTab(id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8,
                background: tab === id ? PALETTE.teal : "transparent",
                fontWeight: 500, fontSize: 14,
              }}
            >
              <Icon size={16} />
              {label}
            </div>
          ))}
        </nav>
        <div style={{ padding: "14px 20px 0", borderTop: `1px solid ${PALETTE.inkSoft}`, margin: "0 12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#cfd5dd", overflow: "hidden" }}>
              <User size={14} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentUser?.username}</span>
            </div>
            <LogOut size={15} color="#cfd5dd" style={{ cursor: "pointer", flexShrink: 0 }} onClick={onLogout} />
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
        {tab === "dashboard" && (
          <Dashboard totals={totals} monthlyData={monthlyData} paymentData={paymentData} topProducts={topProducts} productsCount={products.length} />
        )}
        {tab === "productos" && (
          <Productos
            products={products}
            canModify={currentUser?.canModify}
            onAdd={() => { setEditingProduct(null); setProductModal(true); }}
            onEdit={(p) => { setEditingProduct(p); setProductModal(true); }}
            onDelete={deleteProduct}
          />
        )}
        {tab === "ventas" && (
          <Ventas sales={sales} products={products} canModify={currentUser?.canModify} onAdd={() => setSaleModal(true)} onDelete={deleteSale} />
        )}
        {tab === "gastos" && (
          <Gastos expenses={expenses} canModify={currentUser?.canModify} onAdd={() => setExpenseModal(true)} onDelete={deleteExpense} />
        )}
        {tab === "usuarios" && currentUser?.role === "Administrador" && (
          <Usuarios users={users} currentUser={currentUser} onAddUser={onAddUser} onUpdatePassword={onUpdatePassword} onDeleteUser={onDeleteUser} />
        )}
      </div>

      {productModal && (
        <ProductModal
          initial={editingProduct}
          onClose={() => { setProductModal(false); setEditingProduct(null); }}
          onSave={(p) => {
            if (editingProduct) updateProduct(editingProduct.id, p);
            else addProduct(p);
            setProductModal(false);
            setEditingProduct(null);
          }}
        />
      )}
      {saleModal && <SaleModal products={products} onClose={() => setSaleModal(false)} onSave={(s) => { addSale(s); setSaleModal(false); }} />}
      {expenseModal && <ExpenseModal onClose={() => setExpenseModal(false)} onSave={(e) => { addExpense(e); setExpenseModal(false); }} />}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="zt-card" style={{ background: "#fff", borderRadius: 10, padding: "18px 20px", flex: 1, borderTop: `3px solid ${accent}`, boxShadow: "0 1px 3px rgba(27,36,48,0.08)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: PALETTE.ink50, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>
        <Icon size={14} /> {label}
      </div>
      <div className="zt-mono" style={{ fontSize: 24, fontWeight: 600, marginTop: 8, color: PALETTE.ink }}>{value}</div>
    </div>
  );
}

function Dashboard({ totals, monthlyData, paymentData, topProducts, productsCount }) {
  return (
    <div>
      <h1 className="zt-heading" style={{ fontSize: 26, marginBottom: 4 }}>Panel general</h1>
      <p style={{ color: PALETTE.ink50, marginTop: 0, marginBottom: 20, fontSize: 14 }}>Resumen de ingresos, egresos y ganancia de tu negocio</p>

      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <KpiCard icon={TrendingUp} label="Ingresos totales" value={currency(totals.ingresos)} accent={PALETTE.teal} />
        <KpiCard icon={TrendingDown} label="Egresos totales" value={currency(totals.egresos)} accent={PALETTE.brick} />
        <KpiCard icon={Wallet} label="Ganancia neta" value={currency(totals.gananciaNeta)} accent={PALETTE.mustard} />
        <KpiCard icon={Package} label="Unidades en stock" value={`${totals.stockTotal} (${productsCount} productos)`} accent={PALETTE.ink} />
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ flex: 2, minWidth: 320, background: "#fff", borderRadius: 10, padding: 20, boxShadow: "0 1px 3px rgba(27,36,48,0.08)" }}>
          <div className="zt-heading" style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Ingresos vs. Egresos por mes</div>
          {monthlyData.length === 0 ? (
            <EmptyHint text="Registra ventas o gastos para ver el gráfico." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.parchmentDark} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: PALETTE.ink50 }} />
                <YAxis tick={{ fontSize: 12, fill: PALETTE.ink50 }} />
                <Tooltip formatter={(v) => currency(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="ingresos" name="Ingresos" fill={PALETTE.teal} radius={[4, 4, 0, 0]} />
                <Bar dataKey="egresos" name="Egresos" fill={PALETTE.brick} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 260, background: "#fff", borderRadius: 10, padding: 20, boxShadow: "0 1px 3px rgba(27,36,48,0.08)" }}>
          <div className="zt-heading" style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Ventas por método de pago</div>
          {paymentData.length === 0 ? (
            <EmptyHint text="Aún no hay ventas registradas." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={paymentData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={(d) => d.name}>
                  {paymentData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => currency(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 10, padding: 20, boxShadow: "0 1px 3px rgba(27,36,48,0.08)" }}>
        <div className="zt-heading" style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Top 5 productos por ganancia</div>
        {topProducts.length === 0 ? (
          <EmptyHint text="Registra ventas para ver tus productos más rentables." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", color: PALETTE.ink50, fontSize: 12, textTransform: "uppercase" }}>
                <th style={{ padding: "6px 8px" }}>Producto</th>
                <th style={{ padding: "6px 8px" }}>Ingresos</th>
                <th style={{ padding: "6px 8px" }}>Ganancia</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.name} className="zt-row" style={{ borderTop: `1px solid ${PALETTE.parchmentDark}` }}>
                  <td style={{ padding: "8px" }}>{p.name}</td>
                  <td className="zt-mono" style={{ padding: "8px" }}>{currency(p.ingresos)}</td>
                  <td className="zt-mono" style={{ padding: "8px", color: PALETTE.teal, fontWeight: 600 }}>{currency(p.ganancia)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function EmptyHint({ text }) {
  return <div style={{ color: PALETTE.ink50, fontSize: 13, padding: "30px 0", textAlign: "center" }}>{text}</div>;
}

function SectionHeader({ title, subtitle, onAdd, addLabel, showAdd = true }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h1 className="zt-heading" style={{ fontSize: 26, marginBottom: 4 }}>{title}</h1>
        <p style={{ color: PALETTE.ink50, margin: 0, fontSize: 14 }}>{subtitle}</p>
      </div>
      {showAdd && (
        <button className="zt-btn" onClick={onAdd} style={{
          display: "flex", alignItems: "center", gap: 6, background: PALETTE.ink, color: "#fff", border: "none",
          borderRadius: 8, padding: "10px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer",
        }}>
          <Plus size={16} /> {addLabel}
        </button>
      )}
    </div>
  );
}

function Productos({ products, canModify, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <SectionHeader
        title="Productos"
        subtitle={canModify ? "Tu catálogo, con precios de compra, venta y ganancia. Haz clic en un producto para editarlo." : "Tu catálogo, con precios de compra, venta y ganancia."}
        onAdd={onAdd}
        addLabel="Agregar producto"
        showAdd={canModify}
      />
      <div style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 3px rgba(27,36,48,0.08)", overflow: "hidden" }}>
        {products.length === 0 ? (
          <EmptyHint text="Aún no agregaste productos. Usa 'Agregar producto' para comenzar." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", background: PALETTE.parchmentDark, color: PALETTE.ink50, fontSize: 12, textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px" }}>Nombre</th>
                <th style={{ padding: "10px 14px" }}>Categoría</th>
                <th style={{ padding: "10px 14px" }}>P. Compra</th>
                <th style={{ padding: "10px 14px" }}>P. Venta</th>
                <th style={{ padding: "10px 14px" }}>Ganancia / u.</th>
                <th style={{ padding: "10px 14px" }}>Margen</th>
                <th style={{ padding: "10px 14px" }}>Stock</th>
                <th style={{ padding: "10px 14px" }}></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const g = Number(p.salePrice) - Number(p.purchasePrice);
                const margen = p.salePrice > 0 ? (g / Number(p.salePrice)) * 100 : 0;
                return (
                  <tr key={p.id} className="zt-row" onClick={() => canModify && onEdit(p)} style={{ borderTop: `1px solid ${PALETTE.parchmentDark}`, cursor: canModify ? "pointer" : "default" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: "10px 14px", color: PALETTE.ink50 }}>{p.category}</td>
                    <td className="zt-mono" style={{ padding: "10px 14px" }}>{currency(p.purchasePrice)}</td>
                    <td className="zt-mono" style={{ padding: "10px 14px" }}>{currency(p.salePrice)}</td>
                    <td className="zt-mono" style={{ padding: "10px 14px", color: g >= 0 ? PALETTE.teal : PALETTE.brick, fontWeight: 600 }}>{currency(g)}</td>
                    <td className="zt-mono" style={{ padding: "10px 14px", color: PALETTE.mustard, fontWeight: 600 }}>{margen.toFixed(0)}%</td>
                    <td className="zt-mono" style={{ padding: "10px 14px" }}>{p.stock}</td>
                    <td style={{ padding: "10px 14px" }}>
                      {canModify && <Trash2 size={16} color={PALETTE.brick} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); onDelete(p.id); }} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Ventas({ sales, products, canModify, onAdd, onDelete }) {
  const disabled = products.length === 0;
  return (
    <div>
      <SectionHeader title="Ventas" subtitle="Registra cada venta con su método de pago" onAdd={onAdd} addLabel="Registrar venta" showAdd={canModify} />
      {canModify && disabled && <div style={{ marginBottom: 16, fontSize: 13, color: PALETTE.brick }}>Agrega al menos un producto antes de registrar ventas.</div>}
      <div style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 3px rgba(27,36,48,0.08)", overflow: "hidden" }}>
        {sales.length === 0 ? (
          <EmptyHint text="Aún no hay ventas registradas." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", background: PALETTE.parchmentDark, color: PALETTE.ink50, fontSize: 12, textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px" }}>Fecha</th>
                <th style={{ padding: "10px 14px" }}>Producto</th>
                <th style={{ padding: "10px 14px" }}>Cant.</th>
                <th style={{ padding: "10px 14px" }}>Total</th>
                <th style={{ padding: "10px 14px" }}>Ganancia</th>
                <th style={{ padding: "10px 14px" }}>Pago</th>
                <th style={{ padding: "10px 14px" }}></th>
              </tr>
            </thead>
            <tbody>
              {[...sales].reverse().map((s) => (
                <tr key={s.id} className="zt-row" style={{ borderTop: `1px solid ${PALETTE.parchmentDark}` }}>
                  <td style={{ padding: "10px 14px", color: PALETTE.ink50 }}>{s.date}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 500 }}>{s.productName}</td>
                  <td className="zt-mono" style={{ padding: "10px 14px" }}>{s.quantity}</td>
                  <td className="zt-mono" style={{ padding: "10px 14px" }}>{currency(s.total)}</td>
                  <td className="zt-mono" style={{ padding: "10px 14px", color: PALETTE.teal, fontWeight: 600 }}>{currency(s.profit)}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ background: PALETTE.parchmentDark, padding: "3px 8px", borderRadius: 6, fontSize: 12 }}>{s.paymentMethod}</span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    {canModify && <Trash2 size={16} color={PALETTE.brick} style={{ cursor: "pointer" }} onClick={() => onDelete(s.id)} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Gastos({ expenses, canModify, onAdd, onDelete }) {
  return (
    <div>
      <SectionHeader title="Gastos" subtitle="Incluye tus gastos manuales y las compras de mercadería registradas automáticamente" onAdd={onAdd} addLabel="Registrar gasto" showAdd={canModify} />
      <div style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 3px rgba(27,36,48,0.08)", overflow: "hidden" }}>
        {expenses.length === 0 ? (
          <EmptyHint text="Aún no hay gastos registrados." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", background: PALETTE.parchmentDark, color: PALETTE.ink50, fontSize: 12, textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px" }}>Fecha</th>
                <th style={{ padding: "10px 14px" }}>Descripción</th>
                <th style={{ padding: "10px 14px" }}>Categoría</th>
                <th style={{ padding: "10px 14px" }}>Monto</th>
                <th style={{ padding: "10px 14px" }}>Pago</th>
                <th style={{ padding: "10px 14px" }}></th>
              </tr>
            </thead>
            <tbody>
              {[...expenses].reverse().map((e) => (
                <tr key={e.id} className="zt-row" style={{ borderTop: `1px solid ${PALETTE.parchmentDark}` }}>
                  <td style={{ padding: "10px 14px", color: PALETTE.ink50 }}>{e.date}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 500 }}>{e.description}</td>
                  <td style={{ padding: "10px 14px", color: PALETTE.ink50 }}>{e.category}</td>
                  <td className="zt-mono" style={{ padding: "10px 14px", color: PALETTE.brick, fontWeight: 600 }}>{currency(e.amount)}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ background: PALETTE.parchmentDark, padding: "3px 8px", borderRadius: 6, fontSize: 12 }}>{e.paymentMethod}</span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    {canModify && <Trash2 size={16} color={PALETTE.brick} style={{ cursor: "pointer" }} onClick={() => onDelete(e.id)} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const maskUsername = (u) => (u.length <= 2 ? "••" : u.slice(0, 2) + "•".repeat(Math.max(3, u.length - 2)));
const maskPassword = () => "••••••••";

function Usuarios({ users, currentUser, onAddUser, onUpdatePassword, onDeleteUser }) {
  const [revealed, setRevealed] = useState({});
  const [verifyUser, setVerifyUser] = useState(null);
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [createModal, setCreateModal] = useState(false);
  const [passwordModalUser, setPasswordModalUser] = useState(null);
  const [deleteModalUser, setDeleteModalUser] = useState(null);

  const openVerify = (u) => { setVerifyUser(u); setPass(""); setError(""); };

  const confirmReveal = () => {
    if (pass === currentUser?.password) {
      setRevealed({ ...revealed, [verifyUser.id]: true });
      setVerifyUser(null);
    } else {
      setError("Contraseña de administrador incorrecta.");
    }
  };

  const hide = (id, e) => { e.stopPropagation(); setRevealed({ ...revealed, [id]: false }); };

  return (
    <div>
      <SectionHeader
        title="Usuarios"
        subtitle="Las credenciales están ocultas. Toda acción sobre un usuario pide tu contraseña de administrador."
        onAdd={() => setCreateModal(true)}
        addLabel="Crear usuario"
      />

      <div style={{ background: "#fff", borderRadius: 10, boxShadow: "0 1px 3px rgba(27,36,48,0.08)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: "left", background: PALETTE.parchmentDark, color: PALETTE.ink50, fontSize: 12, textTransform: "uppercase" }}>
              <th style={{ padding: "10px 14px" }}>Usuario</th>
              <th style={{ padding: "10px 14px" }}>Contraseña</th>
              <th style={{ padding: "10px 14px" }}>Rol</th>
              <th style={{ padding: "10px 14px" }}>Acceso</th>
              <th style={{ padding: "10px 14px" }}></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isRevealed = !!revealed[u.id];
              const isSelf = u.id === currentUser?.id;
              return (
                <tr
                  key={u.id}
                  className="zt-row"
                  onClick={() => !isRevealed && openVerify(u)}
                  style={{ borderTop: `1px solid ${PALETTE.parchmentDark}`, cursor: isRevealed ? "default" : "pointer" }}
                >
                  <td className="zt-mono" style={{ padding: "10px 14px", fontWeight: 500 }}>{isRevealed ? u.username : maskUsername(u.username)}</td>
                  <td className="zt-mono" style={{ padding: "10px 14px" }}>{isRevealed ? u.password : maskPassword()}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ background: u.role === "Administrador" ? "#FBF0E4" : PALETTE.parchmentDark, color: u.role === "Administrador" ? PALETTE.mustard : PALETTE.ink50, padding: "3px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600 }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px", color: PALETTE.ink50, fontSize: 13 }}>
                    {u.role === "Administrador" ? "Ver y modificar" : u.canModify ? "Ver y modificar" : "Solo ver"}
                  </td>
                  <td style={{ padding: "10px 14px" }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      {isRevealed ? (
                        <EyeOff size={16} color={PALETTE.ink50} style={{ cursor: "pointer" }} onClick={(e) => hide(u.id, e)} />
                      ) : (
                        <Eye size={16} color={PALETTE.ink50} style={{ cursor: "pointer" }} onClick={() => openVerify(u)} />
                      )}
                      <Lock size={16} color={PALETTE.ink50} style={{ cursor: "pointer" }} onClick={() => setPasswordModalUser(u)} />
                      {!isSelf && (
                        <Trash2 size={16} color={PALETTE.brick} style={{ cursor: "pointer" }} onClick={() => setDeleteModalUser(u)} />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {verifyUser && (
        <ModalShell title="Confirmar identidad" onClose={() => setVerifyUser(null)}>
          <p style={{ color: PALETTE.ink50, fontSize: 13, marginTop: 0, marginBottom: 14 }}>
            Ingresa tu contraseña de administrador para ver las credenciales de <strong>{maskUsername(verifyUser.username)}</strong>.
          </p>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Contraseña de administrador</label>
            <input
              style={fieldStyle}
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") confirmReveal(); }}
              placeholder="••••••••"
              autoFocus
            />
          </div>
          {error && <div style={{ color: PALETTE.brick, fontSize: 13, marginBottom: 8 }}>{error}</div>}
          <button type="button" onClick={confirmReveal} className="zt-btn" style={{ width: "100%", marginTop: 8, background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: "pointer" }}>
            Ver credenciales
          </button>
        </ModalShell>
      )}

      {createModal && (
        <CreateUserModal
          existingUsers={users}
          adminPassword={currentUser?.password}
          onClose={() => setCreateModal(false)}
          onCreate={async (newUser) => { await onAddUser(newUser); setCreateModal(false); }}
        />
      )}

      {passwordModalUser && (
        <ChangePasswordModal
          user={passwordModalUser}
          adminPassword={currentUser?.password}
          onClose={() => setPasswordModalUser(null)}
          onSave={async (newPassword) => { await onUpdatePassword(passwordModalUser.id, newPassword); setPasswordModalUser(null); }}
        />
      )}

      {deleteModalUser && (
        <DeleteUserModal
          user={deleteModalUser}
          adminPassword={currentUser?.password}
          onClose={() => setDeleteModalUser(null)}
          onConfirm={async () => { await onDeleteUser(deleteModalUser.id); setDeleteModalUser(null); }}
        />
      )}
    </div>
  );
}

function ChangePasswordModal({ user, adminPassword, onClose, onSave }) {
  const [newPassword, setNewPassword] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    if (newPassword.length < 4) { setError("La contraseña debe tener al menos 4 caracteres."); return; }
    if (adminPass !== adminPassword) { setError("Contraseña de administrador incorrecta."); return; }
    setBusy(true);
    await onSave(newPassword);
    setBusy(false);
  };

  return (
    <ModalShell title="Cambiar contraseña" onClose={onClose}>
      <p style={{ color: PALETTE.ink50, fontSize: 13, marginTop: 0, marginBottom: 14 }}>
        Nueva contraseña para <strong>{maskUsername(user.username)}</strong>.
      </p>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Nueva contraseña</label>
        <input style={fieldStyle} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" autoFocus />
      </div>
      <div style={{ marginBottom: 8, paddingTop: 8, borderTop: `1px dashed ${PALETTE.parchmentDark}` }}>
        <label style={labelStyle}>Contraseña de administrador</label>
        <input
          style={fieldStyle}
          type="password"
          value={adminPass}
          onChange={(e) => setAdminPass(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Confirma tu contraseña de admin"
        />
      </div>
      {error && <div style={{ color: PALETTE.brick, fontSize: 13, marginBottom: 8 }}>{error}</div>}
      <button type="button" onClick={submit} disabled={busy} className="zt-btn" style={{ width: "100%", marginTop: 6, background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}>
        {busy ? "Guardando…" : "Guardar contraseña"}
      </button>
    </ModalShell>
  );
}

function DeleteUserModal({ user, adminPassword, onClose, onConfirm }) {
  const [adminPass, setAdminPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    if (adminPass !== adminPassword) { setError("Contraseña de administrador incorrecta."); return; }
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };

  return (
    <ModalShell title="Eliminar usuario" onClose={onClose}>
      <p style={{ color: PALETTE.ink50, fontSize: 13, marginTop: 0, marginBottom: 14 }}>
        Esto eliminará el acceso de <strong>{maskUsername(user.username)}</strong> de forma permanente.
      </p>
      <div style={{ marginBottom: 8 }}>
        <label style={labelStyle}>Contraseña de administrador</label>
        <input
          style={fieldStyle}
          type="password"
          value={adminPass}
          onChange={(e) => setAdminPass(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="••••••••"
          autoFocus
        />
      </div>
      {error && <div style={{ color: PALETTE.brick, fontSize: 13, marginBottom: 8 }}>{error}</div>}
      <button type="button" onClick={submit} disabled={busy} className="zt-btn" style={{ width: "100%", marginTop: 6, background: PALETTE.brick, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}>
        {busy ? "Eliminando…" : "Eliminar usuario"}
      </button>
    </ModalShell>
  );
}

function CreateUserModal({ existingUsers, adminPassword, onClose, onCreate }) {
  const [form, setForm] = useState({ username: "", password: "", access: "lectura", adminPass: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    if (!form.username.trim() || !form.password) { setError("Completa usuario y contraseña."); return; }
    if (form.password.length < 4) { setError("La contraseña debe tener al menos 4 caracteres."); return; }
    if (existingUsers.some((u) => u.username.toLowerCase() === form.username.trim().toLowerCase())) {
      setError("Ese usuario ya existe."); return;
    }
    if (form.adminPass !== adminPassword) { setError("Contraseña de administrador incorrecta."); return; }
    setBusy(true);
    await onCreate({
      username: form.username.trim(),
      password: form.password,
      role: "Usuario",
      canModify: form.access === "edicion",
    });
    setBusy(false);
  };

  return (
    <ModalShell title="Crear usuario" onClose={onClose}>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Usuario</label>
        <input style={fieldStyle} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="nombre de usuario" autoFocus />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Contraseña</label>
        <input style={fieldStyle} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Nivel de acceso</label>
        <select style={fieldStyle} value={form.access} onChange={(e) => setForm({ ...form, access: e.target.value })}>
          <option value="lectura">Solo ver</option>
          <option value="edicion">Ver y modificar</option>
        </select>
      </div>
      <div style={{ marginBottom: 8, paddingTop: 8, borderTop: `1px dashed ${PALETTE.parchmentDark}` }}>
        <label style={labelStyle}>Contraseña de administrador</label>
        <input
          style={fieldStyle}
          type="password"
          value={form.adminPass}
          onChange={(e) => setForm({ ...form, adminPass: e.target.value })}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Confirma tu contraseña de admin"
        />
      </div>
      {error && <div style={{ color: PALETTE.brick, fontSize: 13, marginBottom: 8 }}>{error}</div>}
      <button type="button" onClick={submit} disabled={busy} className="zt-btn" style={{ width: "100%", marginTop: 6, background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}>
        {busy ? "Creando…" : "Crear usuario"}
      </button>
    </ModalShell>
  );
}

/* ---------- Modals ---------- */

function ModalShell({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(27,36,48,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <div style={{ background: "#fff", borderRadius: 12, padding: 24, width: 380, maxWidth: "90vw", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div className="zt-heading" style={{ fontSize: 18, fontWeight: 600 }}>{title}</div>
          <X size={18} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

const fieldStyle = { width: "100%", padding: "9px 10px", borderRadius: 7, border: `1px solid ${PALETTE.parchmentDark}`, fontSize: 14, marginTop: 4, boxSizing: "border-box", outline: "none" };
const labelStyle = { fontSize: 12, fontWeight: 600, color: PALETTE.ink50, textTransform: "uppercase", letterSpacing: 0.3 };

function ProductModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial
      ? { name: initial.name, category: initial.category, purchasePrice: initial.purchasePrice, salePrice: initial.salePrice, stock: initial.stock, paymentMethod: initial.paymentMethod || PAYMENT_METHODS[0] }
      : { name: "", category: PRODUCT_CATEGORIES[0], purchasePrice: "", salePrice: "", stock: "", paymentMethod: PAYMENT_METHODS[0] }
  );
  const ganancia = (Number(form.salePrice) || 0) - (Number(form.purchasePrice) || 0);
  const stockDiff = initial ? Number(form.stock || 0) - Number(initial.stock || 0) : Number(form.stock || 0);
  const inversion = Math.max(0, stockDiff) * (Number(form.purchasePrice) || 0);

  const submit = () => {
    if (!form.name || form.purchasePrice === "" || form.salePrice === "") return;
    onSave({ ...form, purchasePrice: Number(form.purchasePrice), salePrice: Number(form.salePrice), stock: Number(form.stock) || 0 });
  };

  return (
    <ModalShell title={initial ? "Editar producto" : "Agregar producto"} onClose={onClose}>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Nombre</label>
        <input style={fieldStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej. Polo algodón" autoFocus />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Categoría</label>
        <select style={fieldStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Precio compra</label>
          <input style={fieldStyle} type="number" step="0.01" min="0" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} placeholder="0.00" />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Precio venta</label>
          <input style={fieldStyle} type="number" step="0.01" min="0" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} placeholder="0.00" />
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Stock inicial</label>
        <input style={fieldStyle} type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Método de pago (compra)</label>
        <select style={fieldStyle} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
          {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      <div style={{ background: PALETTE.parchment, borderRadius: 8, padding: "10px 12px", marginBottom: 12, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
        <span style={{ color: PALETTE.ink50, fontWeight: 600 }}>Ganancia por unidad</span>
        <span className="zt-mono" style={{ fontWeight: 700, color: ganancia >= 0 ? PALETTE.teal : PALETTE.brick }}>{currency(ganancia)}</span>
      </div>
      {inversion > 0 && (
        <div style={{ background: "#FBF0E4", borderRadius: 8, padding: "10px 12px", marginBottom: 16, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span style={{ color: PALETTE.brick, fontWeight: 600 }}>Se registrará como gasto</span>
          <span className="zt-mono" style={{ fontWeight: 700, color: PALETTE.brick }}>{currency(inversion)}</span>
        </div>
      )}
      <button type="button" onClick={submit} className="zt-btn" style={{ width: "100%", background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: "pointer" }}>{initial ? "Guardar cambios" : "Guardar producto"}</button>
    </ModalShell>
  );
}

function SaleModal({ products, onClose, onSave }) {
  const [form, setForm] = useState({ productId: products[0]?.id || "", quantity: 1, paymentMethod: PAYMENT_METHODS[0], date: todayStr() });
  const product = products.find((p) => p.id === form.productId);
  const total = product ? Number(product.salePrice) * Number(form.quantity || 0) : 0;
  const profit = product ? (Number(product.salePrice) - Number(product.purchasePrice)) * Number(form.quantity || 0) : 0;

  const submit = () => {
    if (!form.productId || !form.quantity) return;
    onSave(form);
  };

  if (products.length === 0) return null;

  return (
    <ModalShell title="Registrar venta" onClose={onClose}>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Producto</label>
        <select style={fieldStyle} value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} (stock: {p.stock})</option>)}
        </select>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Cantidad</label>
          <input style={fieldStyle} type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Fecha</label>
          <input style={fieldStyle} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Método de pago</label>
        <select style={fieldStyle} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
          {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      <div style={{ background: PALETTE.parchment, borderRadius: 8, padding: "10px 12px", marginBottom: 16, fontSize: 13 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ color: PALETTE.ink50, fontWeight: 600 }}>Total</span>
          <span className="zt-mono" style={{ fontWeight: 700 }}>{currency(total)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: PALETTE.ink50, fontWeight: 600 }}>Ganancia</span>
          <span className="zt-mono" style={{ fontWeight: 700, color: PALETTE.teal }}>{currency(profit)}</span>
        </div>
      </div>
      <button type="button" onClick={submit} className="zt-btn" style={{ width: "100%", background: PALETTE.ink, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: "pointer" }}>Registrar venta</button>
    </ModalShell>
  );
}

function ExpenseModal({ onClose, onSave }) {
  const [form, setForm] = useState({ description: "", amount: "", category: EXPENSE_CATEGORIES[0], paymentMethod: PAYMENT_METHODS[0], date: todayStr() });

  const submit = () => {
    if (!form.description || form.amount === "") return;
    onSave({ ...form, amount: Number(form.amount) });
  };

  return (
    <ModalShell title="Registrar gasto" onClose={onClose}>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Descripción</label>
        <input style={fieldStyle} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Ej. Alquiler de local" autoFocus />
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Monto</label>
          <input style={fieldStyle} type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Fecha</label>
          <input style={fieldStyle} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Categoría</label>
        <select style={fieldStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Método de pago</label>
        <select style={fieldStyle} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
          {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      <button type="button" onClick={submit} className="zt-btn" style={{ width: "100%", background: PALETTE.brick, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 600, cursor: "pointer" }}>Guardar gasto</button>
    </ModalShell>
  );
}
