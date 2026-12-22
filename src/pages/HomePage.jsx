import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowDownToLine, Bitcoin, CheckCircle2, ChevronRight, CircleHelp, Headphones, LockKeyhole, ShieldCheck, Sparkles, TrendingUp, Wallet as WalletIcon } from 'lucide-react';
import api from '../services/api.js';
import Header from '../layout/Header.jsx';
import Footer from '../layout/Footer.jsx';
import CommunityReviews from '../components/CommunityReviews.jsx';

const decimal = (value) => value?.$numberDecimal || value;

export default function HomePage() {
  const [plans, setPlans] = useState([]);
  const [feed, setFeed] = useState([]);
  const [plansUnavailable, setPlansUnavailable] = useState(false);
  const [amount, setAmount] = useState(1000);
  const [planId, setPlanId] = useState('');

  useEffect(() => {
    api.get('/investments/plans').then((response) => {
      setPlans(response.data);
      setPlanId(response.data[0]?._id || '');
    }).catch(() => setPlansUnavailable(true));
    api.get('/investments/live-feed').then((response) => setFeed(response.data)).catch(() => setFeed([]));
  }, []);

  const plan = plans.find((item) => item._id === planId);

  return (
    <><Header/><main>
      <section className="hero wrap">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse"/> DIGITAL ASSET ACCOUNTS</div><h1>Your crypto<br/><em>account</em>, clearly managed</h1><p>View network-specific receiving addresses, submit transaction details for review, and track your account balances and activity in one place.</p><div className="hero-buttons"><Link className="btn gold" to="/register">Create Account <ChevronRight size={17}/></Link><a className="btn outline" href="#plans">View Plans</a></div><div className="hero-note"><ShieldCheck size={16}/> Confirm the asset and network before sending any funds.</div></div>
        <div className="coin-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="coin"><Bitcoin size={112}/></div><div className="coin-caption">SUPPORTED ASSETS<br/><b>BTC · ETH · USDT</b></div><div className="float-stat">↗ <strong>Wallet</strong><br/><small>Account overview</small></div></div>
      </section>
      <section className="ticker wrap"><div><b>3</b><small>Supported assets</small></div><div><b>Review</b><small>Deposits checked by staff</small></div><div><b>24/7</b><small>Account access</small></div><div><b>Secure</b><small>Authenticated sessions</small></div></section>
      <section id="about" className="split wrap section"><div className="about-visual"><div className="grid-glow"><TrendingUp size={112}/><span>ACCOUNT OVERVIEW</span></div></div><div><div className="eyebrow">ABOUT BAYHASH</div><h2>Manage digital assets<br/><em>with clear account activity.</em></h2><p>Submit deposit transaction details for administrator review, see credited balances, and review account activity from a single dashboard.</p><div className="checks"><span><CheckCircle2/> Network-labelled addresses</span><span><CheckCircle2/> Transaction review queue</span><span><CheckCircle2/> Balance history</span><span><CheckCircle2/> Account notifications</span></div><a className="btn gold" href="#plans">Review plans</a></div></section>
      <section className="section wrap center"><div className="eyebrow">GET STARTED</div><h2>Three steps to manage your account</h2><div className="three-grid">{[['01','Create an account','Register with your email and sign in securely.'],['02','Review the receiving address','Choose the correct asset and network before sending.'],['03','Submit transaction details','Provide the transaction hash and track the review status.']].map((item) => <article className="info-card" key={item[0]}><b className="step">{item[0]}</b><h3>{item[1]}</h3><p>{item[2]}</p></article>)}</div></section>
      <section id="features" className="section wrap center"><div className="eyebrow">ACCOUNT FEATURES</div><h2>Tools to keep activity clear</h2><div className="three-grid">{[[ShieldCheck,'Review before credit','Submitted deposits stay pending until an administrator reviews them.'],[Activity,'Track account activity','Review deposits, withdrawals, and plan activity in one history.'],[CircleHelp,'See plan terms','Review plan duration, amount limits, and stated rates before enrolling.'],[WalletIcon,'Multiple assets','Manage USDT, BTC, and ETH account balances.'],[LockKeyhole,'Account controls','Use authenticated access and protected sessions.'],[Headphones,'Account support','Find guidance as you manage your account.']].map(([Icon,title,description]) => <article className="feature-card" key={title}><Icon/><h3>{title}</h3><p>{description}</p></article>)}</div></section>
      <section id="plans" className="section wrap center"><div className="eyebrow">INVESTMENT PLANS</div><h2>Review available plans</h2><p className="section-sub">Rates and projected outcomes are plan terms, not guaranteed returns. Review all terms and risks before enrolling.</p>{plans.length ? <div className="plan-grid">{plans.map((item, index) => <article key={item._id} className={`plan-card ${index === 1 ? 'featured' : ''}`}><div className="plan-icon"><TrendingUp/></div><h3>{item.name}</h3><p className="muted">Plan terms</p><div className="plan-roi">{decimal(item.roiPercent)}% <small>stated rate</small></div><div className="plan-meta">{item.durationHours} hour term</div><div className="plan-range">${decimal(item.minAmount)} – ${decimal(item.maxAmount)}</div><Link className="btn outline full" to="/register">View plan <ChevronRight size={16}/></Link></article>)}</div> : <p className="muted">{plansUnavailable ? 'Plans are temporarily unavailable. Please try again later.' : 'Loading available plans…'}</p>}
        <div className="calculator"><div><div className="eyebrow">ESTIMATE</div><h3>Calculate a plan amount</h3><p>Illustrative estimate only; actual results may differ.</p></div><label>Plan<select value={planId} onChange={(event) => setPlanId(event.target.value)} disabled={!plans.length}>{plans.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select></label><label>Amount<input type="number" value={amount} min="0" onChange={(event) => setAmount(event.target.value)}/></label><div className="estimate"><small>Estimated total*</small><b>${(Number(amount || 0) * (1 + Number(decimal(plan?.roiPercent) || 0) / 100)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</b></div></div>
      </section>
      <section className="section wrap center"><div className="eyebrow">SERVICES</div><h2>Account tools</h2><div className="three-grid">{[['Wallet overview','View current balances and locked amounts.'],['Plan details','Review available investment terms and duration.'],['Activity history','Track deposit requests and account transactions.']].map(([title,description]) => <article className="info-card" key={title}><Sparkles className="gold-icon"/><h3>{title}</h3><p>{description}</p></article>)}</div></section>
      <section className="split wrap section"><div><div className="eyebrow">RECENT ACCOUNT ACTIVITY</div><h2>Latest transactions</h2><p>Only completed account transactions are shown here.</p></div><div className="activity-list">{feed.length ? feed.map((item, index) => <div className="activity-row" key={`${item.createdAt}-${index}`}><span className="activity-icon"><ArrowDownToLine/></span><span><b>{item.user}</b><small>{item.type === 'WITHDRAWAL' ? 'Withdrawal' : 'Deposit'}</small></span><strong>{item.amount} {item.currency}</strong><small className="green">{item.status}</small></div>) : <p className="muted">No recent completed transactions.</p>}</div></section>
      <section id="faq" className="section wrap center"><div className="eyebrow">FAQ</div><h2>Important information</h2><div className="faq"><details><summary>How are deposits credited?</summary><p>Submit the transaction hash after sending to the displayed receiving address. An administrator must review and verify the transaction before the account balance is credited.</p></details><details><summary>Does the platform verify blockchain transactions automatically?</summary><p>No. Transaction hashes are submitted as proof and must be checked by an administrator on the correct network.</p></details><details><summary>Are plan rates guaranteed?</summary><p>No. Stated rates and estimates are not guaranteed. Read the full plan terms and understand the risks before enrolling.</p></details></div></section>
      <CommunityReviews/>
    </main><Footer/></>
  );
}
