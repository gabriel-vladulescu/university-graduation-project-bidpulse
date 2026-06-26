import { ArrowRight, Bell, Gavel, ShieldCheck, Timer, TrendingUp, Trophy, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { User } from "../api";

export default function IntroPage({ user }: { user: User | null }) {
  return (
    <section className="intro-page">
      <div className="intro-hero">
        <div className="intro-copy">
          <p className="eyebrow">Live Auction Marketplace</p>
          <h1>Bid. Win.<br />Sell.</h1>
          <p className="intro-lead">
            BidPulse is the real-time marketplace where every bid matters. Buy unique items at the right price or sell to the highest bidder — with live updates, instant alerts, and fair auctions you can trust.
          </p>
          <div className="button-row">
            <Link className="primary-button" to="/auctions"><Gavel size={18} /> Browse auctions</Link>
            {!user && <Link className="secondary-button" to="/register"><ShieldCheck size={18} /> Join free</Link>}
            {user && <Link className="secondary-button" to="/create-auction"><TrendingUp size={18} /> Sell an item</Link>}
          </div>
        </div>
        <div className="intro-preview">
          <div className="preview-header">
            <span>🔴 Live now</span>
            <strong>ACTIVE</strong>
          </div>
          <div className="preview-price">
            <span>Current bid</span>
            <strong>$1,850.00</strong>
          </div>
          <div className="preview-countdown">
            <Timer size={16} />
            <span>14m 28s remaining</span>
          </div>
          <div className="preview-feed">
            <div><TrendingUp size={15} /> New bid — $1,850 by Bob</div>
            <div><Bell size={15} /> Alex was outbid · notified instantly</div>
            <div><Trophy size={15} /> Leading: Bob Jones · $1,850</div>
            <div><Users size={15} /> 12 people watching live</div>
          </div>
        </div>
      </div>

      <div className="feature-strip">
        <div>
          <ShieldCheck size={22} />
          <strong>Secure & Trusted</strong>
          <span>Every account is verified. Your bids and listings are protected at every step.</span>
        </div>
        <div>
          <Zap size={22} />
          <strong>Live Bidding</strong>
          <span>Prices update in real time for everyone in the room — no refresh needed.</span>
        </div>
        <div>
          <Bell size={22} />
          <strong>Instant Alerts</strong>
          <span>Get notified the moment you're outbid so you can respond before it ends.</span>
        </div>
        <div>
          <Trophy size={22} />
          <strong>Fair Auctions</strong>
          <span>Every auction runs on a transparent countdown. The highest bidder always wins.</span>
        </div>
      </div>

      <div className="demo-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">How it works</p>
            <h2>Start buying or selling in minutes</h2>
          </div>
        </div>
        <div className="demo-points">
          <div className="card">
            <ShieldCheck size={20} />
            <strong>1. Create an account</strong>
            <span>Sign up for free and get access to the full marketplace — no card required.</span>
          </div>
          <div className="card">
            <Gavel size={20} />
            <strong>2. Find what you want</strong>
            <span>Browse active auctions, filter by price, and watch the items you like.</span>
          </div>
          <div className="card">
            <TrendingUp size={20} />
            <strong>3. Bid in real time</strong>
            <span>Place your bid and watch the live feed — every update lands instantly for all participants.</span>
          </div>
          <div className="card">
            <Trophy size={20} />
            <strong>4. Win or sell</strong>
            <span>The highest bid when the clock hits zero wins. Sellers get the best price, buyers get their item.</span>
          </div>
        </div>
        <div className="demo-cta">
          <Link className="primary-button" to="/auctions">Browse live auctions <ArrowRight size={17} /></Link>
          {!user && <Link className="ghost-button" to="/register">Create free account <ArrowRight size={17} /></Link>}
        </div>
      </div>
    </section>
  );
}
