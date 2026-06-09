import { useState, useEffect, useMemo } from "react";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ─── 颜色系统 ───────────────────────────────────────────────
const PALETTE = {
  bg: "#0F1117",
  surface: "#1A1D27",
  card: "#21253A",
  accent: "#6C63FF",
  accentLight: "#8B85FF",
  income: "#34D399",
  expense: "#F87171",
  muted: "#6B7280",
  text: "#F1F5F9",
  textSoft: "#94A3B8",
  border: "#2D3250",
};

const CATEGORY_COLORS = {
  餐饮: "#F87171", 交通: "#FB923C", 购物: "#FBBF24",
  娱乐: "#A78BFA", 医疗: "#60A5FA", 居家: "#34D399",
  教育: "#2DD4BF", 其他: "#94A3B8",
  工资: "#34D399", 副业: "#6C63FF", 理财: "#F472B6", 其他收入: "#94A3B8",
};

const EXPENSE_CATS = ["餐饮","交通","购物","娱乐","医疗","居家","教育","其他"];
const INCOME_CATS  = ["工资","副业","理财","其他收入"];

// ─── 初始数据 ────────────────────────────────────────────────
const DEMO = [
  { id:1, type:"expense", category:"餐饮",  amount:128,  date:"2026-06-01", note:"午餐+晚餐" },
  { id:2, type:"expense", category:"交通",  amount:45,   date:"2026-06-02", note:"滴滴打车" },
  { id:3, type:"income",  category:"工资",  amount:8500, date:"2026-06-03", note:"6月工资" },
  { id:4, type:"expense", category:"购物",  amount:320,  date:"2026-06-04", note:"衣服" },
  { id:5, type:"expense", category:"餐饮",  amount:88,   date:"2026-06-05", note:"朋友聚餐" },
  { id:6, type:"expense", category:"娱乐",  amount:60,   date:"2026-06-06", note:"电影" },
  { id:7, type:"income",  category:"副业",  amount:1200, date:"2026-06-07", note:"设计稿费" },
  { id:8, type:"expense", category:"居家",  amount:200,  date:"2026-06-08", note:"水电费" },
];

// ─── 工具函数 ────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().slice(0, 10);

// ─── 组件：顶部概览卡 ────────────────────────────────────────
function SummaryCards({ records }) {
  const income  = records.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0);
  const expense = records.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  const balance = income - expense;
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:20 }}>
      {[
        { label:"总收入", value:income,  color:PALETTE.income },
        { label:"总支出", value:expense, color:PALETTE.expense },
        { label:"结余",   value:balance, color: balance >= 0 ? PALETTE.income : PALETTE.expense },
      ].map(c => (
        <div key={c.label} style={{ background:PALETTE.card, borderRadius:14, padding:"16px 14px", borderTop:`3px solid ${c.color}` }}>
          <div style={{ color:PALETTE.textSoft, fontSize:12, marginBottom:6 }}>{c.label}</div>
          <div style={{ color:c.color, fontSize:18, fontWeight:700 }}>¥{fmt(c.value)}</div>
        </div>
      ))}
    </div>
  );
}

// ─── 组件：添加记录弹层 ──────────────────────────────────────
function AddModal({ onClose, onSave }) {
  const [type, setType]     = useState("expense");
  const [cat,  setCat]      = useState("餐饮");
  const [amt,  setAmt]      = useState("");
  const [date, setDate]     = useState(today());
  const [note, setNote]     = useState("");

  const cats = type === "expense" ? EXPENSE_CATS : INCOME_CATS;
  useEffect(() => { setCat(cats[0]); }, [type]);

  const save = () => {
    if (!amt || isNaN(Number(amt)) || Number(amt) <= 0) return;
    onSave({ id: Date.now(), type, category: cat, amount: Number(amt), date, note });
    onClose();
  };

  const inputStyle = {
    width:"100%", background:PALETTE.surface, border:`1px solid ${PALETTE.border}`,
    borderRadius:10, padding:"10px 14px", color:PALETTE.text, fontSize:15, outline:"none", boxSizing:"border-box",
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.65)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center" }}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background:PALETTE.card, borderRadius:20, padding:28, width:"min(400px,92vw)", boxShadow:"0 24px 60px rgba(0,0,0,.5)" }}>
        <h2 style={{ color:PALETTE.text, margin:"0 0 20px", fontSize:18 }}>添加记录</h2>

        {/* 收支切换 */}
        <div style={{ display:"flex", background:PALETTE.surface, borderRadius:10, padding:4, marginBottom:16 }}>
          {["expense","income"].map(t => (
            <button key={t} onClick={() => setType(t)} style={{
              flex:1, padding:"8px 0", borderRadius:8, border:"none", cursor:"pointer", fontSize:14, fontWeight:600,
              background: type===t ? (t==="expense" ? PALETTE.expense : PALETTE.income) : "transparent",
              color: type===t ? "#fff" : PALETTE.muted, transition:"all .2s",
            }}>{t==="expense" ? "支出" : "收入"}</button>
          ))}
        </div>

        {/* 分类 */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:16 }}>
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding:"6px 14px", borderRadius:20, border:"none", cursor:"pointer", fontSize:13,
              background: cat===c ? CATEGORY_COLORS[c] : PALETTE.surface,
              color: cat===c ? "#fff" : PALETTE.textSoft, transition:"all .2s",
            }}>{c}</button>
          ))}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <input style={inputStyle} type="number" placeholder="金额 (元)" value={amt} onChange={e => setAmt(e.target.value)} />
          <input style={inputStyle} type="date" value={date} onChange={e => setDate(e.target.value)} />
          <input style={inputStyle} type="text" placeholder="备注（可选）" value={note} onChange={e => setNote(e.target.value)} />
        </div>

        <div style={{ display:"flex", gap:10, marginTop:20 }}>
          <button onClick={onClose} style={{ flex:1, padding:"12px 0", borderRadius:12, border:`1px solid ${PALETTE.border}`, background:"transparent", color:PALETTE.textSoft, cursor:"pointer", fontSize:15 }}>取消</button>
          <button onClick={save} style={{ flex:2, padding:"12px 0", borderRadius:12, border:"none", background:PALETTE.accent, color:"#fff", cursor:"pointer", fontSize:15, fontWeight:700 }}>保存</button>
        </div>
      </div>
    </div>
  );
}

// ─── 组件：AI 分析面板 ───────────────────────────────────────
function AIPanel({ records }) {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState("");

  const analyze = async () => {
    setLoading(true);
    setResult("");
    const summary = records.slice(-30).map(r =>
      `${r.date} [${r.type==="income"?"收入":"支出"}] ${r.category} ¥${r.amount} ${r.note||""}`
    ).join("\n");

    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "你是一个专业的个人理财顾问。请根据用户的账单数据，用简洁友好的中文给出消费分析和建议。格式：先给出2-3句总体评价，然后列出2-3条具体建议，最后一句鼓励的话。不要使用Markdown标题符号。",
          messages: [{ role:"user", content:`以下是我最近的账单记录：\n\n${summary}\n\n请帮我分析消费习惯并给出理财建议。` }],
        }),
      });
      const data = await resp.json();
      const text = data.content?.map(b => b.text||"").join("") || "分析失败，请重试。";
      setResult(text);
    } catch {
      setResult("网络错误，请稍后重试。");
    }
    setLoading(false);
  };

  return (
    <div style={{ background:PALETTE.card, borderRadius:16, padding:20, marginBottom:20 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom: result ? 16 : 0 }}>
        <div>
          <div style={{ color:PALETTE.text, fontWeight:700, fontSize:16 }}>✨ AI 智能分析</div>
          <div style={{ color:PALETTE.textSoft, fontSize:12, marginTop:2 }}>基于你的账单数据生成个性化建议</div>
        </div>
        <button onClick={analyze} disabled={loading || records.length===0} style={{
          padding:"9px 18px", borderRadius:10, border:"none", cursor: loading||records.length===0 ? "not-allowed" : "pointer",
          background: loading||records.length===0 ? PALETTE.surface : `linear-gradient(135deg,${PALETTE.accent},${PALETTE.accentLight})`,
          color:"#fff", fontSize:13, fontWeight:700, opacity: records.length===0 ? .5 : 1,
        }}>{loading ? "分析中…" : "开始分析"}</button>
      </div>
      {loading && (
        <div style={{ display:"flex", gap:6, alignItems:"center", color:PALETTE.textSoft, fontSize:14 }}>
          <span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>⏳</span> 正在分析你的账单…
        </div>
      )}
      {result && (
        <div style={{ background:PALETTE.surface, borderRadius:12, padding:16, color:PALETTE.textSoft, fontSize:14, lineHeight:1.8, whiteSpace:"pre-wrap" }}>
          {result}
        </div>
      )}
    </div>
  );
}

// ─── 主应用 ──────────────────────────────────────────────────
export default function App() {
  const [records,    setRecords]    = useState(() => {
    try { const s = localStorage.getItem("budget_records"); return s ? JSON.parse(s) : DEMO; } catch { return DEMO; }
  });
  const [tab,        setTab]        = useState("home");   // home | charts | records
  const [showAdd,    setShowAdd]    = useState(false);
  const [filter,     setFilter]     = useState("all");    // all | income | expense

  useEffect(() => {
    try { localStorage.setItem("budget_records", JSON.stringify(records)); } catch {}
  }, [records]);

  const addRecord = (r) => setRecords(prev => [r, ...prev]);
  const delRecord = (id) => setRecords(prev => prev.filter(r => r.id !== id));

  // ── 图表数据 ─────────────────────────────────────────────
  const catPie = useMemo(() => {
    const m = {};
    records.filter(r => r.type==="expense").forEach(r => { m[r.category] = (m[r.category]||0) + r.amount; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [records]);

  const trendLine = useMemo(() => {
    const m = {};
    records.forEach(r => {
      const d = r.date.slice(0,7);
      if (!m[d]) m[d] = { month:d, income:0, expense:0 };
      m[d][r.type] += r.amount;
    });
    return Object.values(m).sort((a,b) => a.month.localeCompare(b.month)).slice(-6);
  }, [records]);

  // ── 过滤列表 ─────────────────────────────────────────────
  const filtered = records.filter(r => filter==="all" || r.type===filter).sort((a,b) => b.date.localeCompare(a.date));

  // ── 通用样式 ─────────────────────────────────────────────
  const tabBtn = (id, label, icon) => (
    <button key={id} onClick={() => setTab(id)} style={{
      flex:1, padding:"10px 0", background:"transparent", border:"none", cursor:"pointer",
      color: tab===id ? PALETTE.accent : PALETTE.muted, fontSize:12, fontWeight: tab===id ? 700 : 400,
      borderTop: `2px solid ${tab===id ? PALETTE.accent : "transparent"}`, transition:"all .2s",
    }}>
      <div style={{ fontSize:20 }}>{icon}</div>
      <div style={{ marginTop:2 }}>{label}</div>
    </button>
  );

  return (
    <div style={{ minHeight:"100vh", background:PALETTE.bg, color:PALETTE.text, fontFamily:"'PingFang SC','Helvetica Neue',sans-serif" }}>
      <style>{`* { box-sizing:border-box; margin:0; padding:0; } @keyframes spin { to { transform:rotate(360deg); } } input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }`}</style>

      {/* ── 顶部栏 ── */}
      <div style={{ background:PALETTE.surface, padding:"18px 20px 14px", borderBottom:`1px solid ${PALETTE.border}`, position:"sticky", top:0, zIndex:50 }}>
        <div style={{ maxWidth:600, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontSize:20, fontWeight:800, letterSpacing:-0.5 }}>💰 我的账本</div>
            <div style={{ color:PALETTE.textSoft, fontSize:12, marginTop:2 }}>{new Date().toLocaleDateString("zh-CN",{year:"numeric",month:"long"})}</div>
          </div>
          <button onClick={() => setShowAdd(true)} style={{
            background:`linear-gradient(135deg,${PALETTE.accent},${PALETTE.accentLight})`,
            border:"none", borderRadius:12, padding:"10px 18px", color:"#fff", fontWeight:700, fontSize:15, cursor:"pointer",
          }}>+ 记一笔</button>
        </div>
      </div>

      {/* ── 内容区 ── */}
      <div style={{ maxWidth:600, margin:"0 auto", padding:"20px 16px 100px" }}>

        {/* ─ 首页 ─ */}
        {tab === "home" && (
          <>
            <SummaryCards records={records} />
            <AIPanel records={records} />

            {/* 最近记录 */}
            <div style={{ background:PALETTE.card, borderRadius:16, padding:20 }}>
              <div style={{ color:PALETTE.text, fontWeight:700, fontSize:16, marginBottom:14 }}>最近记录</div>
              {records.slice(0,5).map(r => (
                <div key={r.id} style={{ display:"flex", alignItems:"center", padding:"10px 0", borderBottom:`1px solid ${PALETTE.border}` }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:CATEGORY_COLORS[r.category]+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, marginRight:12 }}>
                    {{"餐饮":"🍜","交通":"🚗","购物":"🛍","娱乐":"🎮","医疗":"💊","居家":"🏠","教育":"📚","工资":"💼","副业":"💡","理财":"📈"}[r.category]||"💰"}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:600 }}>{r.category} {r.note && <span style={{ color:PALETTE.muted, fontWeight:400, fontSize:12 }}>· {r.note}</span>}</div>
                    <div style={{ color:PALETTE.muted, fontSize:12 }}>{r.date}</div>
                  </div>
                  <div style={{ color: r.type==="income" ? PALETTE.income : PALETTE.expense, fontWeight:700, fontSize:16 }}>
                    {r.type==="income"?"+":"-"}¥{fmt(r.amount)}
                  </div>
                </div>
              ))}
              {records.length === 0 && <div style={{ color:PALETTE.muted, textAlign:"center", padding:"24px 0" }}>还没有记录，点击「记一笔」开始吧</div>}
            </div>
          </>
        )}

        {/* ─ 图表 ─ */}
        {tab === "charts" && (
          <>
            {/* 支出分类饼图 */}
            <div style={{ background:PALETTE.card, borderRadius:16, padding:20, marginBottom:16 }}>
              <div style={{ color:PALETTE.text, fontWeight:700, fontSize:16, marginBottom:16 }}>支出分类</div>
              {catPie.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={catPie} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {catPie.map((e,i) => <Cell key={i} fill={CATEGORY_COLORS[e.name]||"#94A3B8"} />)}
                    </Pie>
                    <Tooltip formatter={v=>`¥${fmt(v)}`} contentStyle={{ background:PALETTE.surface, border:"none", borderRadius:8, color:PALETTE.text }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div style={{ color:PALETTE.muted, textAlign:"center", padding:"40px 0" }}>暂无支出数据</div>}
            </div>

            {/* 收支趋势折线图 */}
            <div style={{ background:PALETTE.card, borderRadius:16, padding:20 }}>
              <div style={{ color:PALETTE.text, fontWeight:700, fontSize:16, marginBottom:16 }}>收支趋势</div>
              {trendLine.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trendLine}>
                    <XAxis dataKey="month" stroke={PALETTE.muted} tick={{ fontSize:11 }} />
                    <YAxis stroke={PALETTE.muted} tick={{ fontSize:11 }} />
                    <Tooltip formatter={v=>`¥${fmt(v)}`} contentStyle={{ background:PALETTE.surface, border:"none", borderRadius:8, color:PALETTE.text }} />
                    <Legend />
                    <Line type="monotone" dataKey="income"  name="收入" stroke={PALETTE.income}  strokeWidth={2} dot={{ r:4 }} />
                    <Line type="monotone" dataKey="expense" name="支出" stroke={PALETTE.expense} strokeWidth={2} dot={{ r:4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <div style={{ color:PALETTE.muted, textAlign:"center", padding:"40px 0" }}>暂无趋势数据</div>}
            </div>
          </>
        )}

        {/* ─ 明细 ─ */}
        {tab === "records" && (
          <div style={{ background:PALETTE.card, borderRadius:16, padding:20 }}>
            {/* 筛选 */}
            <div style={{ display:"flex", gap:8, marginBottom:16 }}>
              {[["all","全部"],["income","收入"],["expense","支出"]].map(([v,l]) => (
                <button key={v} onClick={() => setFilter(v)} style={{
                  padding:"6px 16px", borderRadius:20, border:"none", cursor:"pointer", fontSize:13,
                  background: filter===v ? PALETTE.accent : PALETTE.surface,
                  color: filter===v ? "#fff" : PALETTE.textSoft,
                }}>{l}</button>
              ))}
            </div>
            {filtered.map(r => (
              <div key={r.id} style={{ display:"flex", alignItems:"center", padding:"11px 0", borderBottom:`1px solid ${PALETTE.border}` }}>
                <div style={{ width:36, height:36, borderRadius:10, background:CATEGORY_COLORS[r.category]+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, marginRight:12 }}>
                  {{"餐饮":"🍜","交通":"🚗","购物":"🛍","娱乐":"🎮","医疗":"💊","居家":"🏠","教育":"📚","工资":"💼","副业":"💡","理财":"📈"}[r.category]||"💰"}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:600 }}>{r.category} {r.note && <span style={{ color:PALETTE.muted, fontWeight:400, fontSize:12 }}>· {r.note}</span>}</div>
                  <div style={{ color:PALETTE.muted, fontSize:12 }}>{r.date}</div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ color: r.type==="income" ? PALETTE.income : PALETTE.expense, fontWeight:700, fontSize:16 }}>
                    {r.type==="income"?"+":"-"}¥{fmt(r.amount)}
                  </div>
                  <button onClick={() => delRecord(r.id)} style={{ background:"transparent", border:"none", cursor:"pointer", color:PALETTE.muted, fontSize:16, padding:"4px" }}>🗑</button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div style={{ color:PALETTE.muted, textAlign:"center", padding:"24px 0" }}>没有符合条件的记录</div>}
          </div>
        )}
      </div>

      {/* ── 底部导航 ── */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:PALETTE.surface, borderTop:`1px solid ${PALETTE.border}`, display:"flex", zIndex:50 }}>
        <div style={{ maxWidth:600, margin:"0 auto", display:"flex", width:"100%" }}>
          {tabBtn("home","首页","🏠")}
          {tabBtn("charts","图表","📊")}
          {tabBtn("records","明细","📋")}
        </div>
      </div>

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onSave={addRecord} />}
    </div>
  );
}
