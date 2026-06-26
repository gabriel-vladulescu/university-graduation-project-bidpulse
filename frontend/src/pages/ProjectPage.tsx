import { ArrowRight, Bell, Gavel, Globe, ShieldCheck, TrendingUp, Trophy, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const values = [
  { icon: ShieldCheck, title: "Secure & Trusted", desc: "Every account is verified and every bid is recorded. Your activity is always protected." },
  { icon: Users, title: "Built for Everyone", desc: "Whether you're a first-time buyer or a regular seller, BidPulse keeps the experience simple." },
  { icon: Zap, title: "Real-Time Speed", desc: "Bids and price updates reach every screen in under a second — no polling, no delays." },
  { icon: Bell, title: "Never Miss a Bid", desc: "Instant notifications the moment you're outbid mean you always have a chance to respond." },
  { icon: Trophy, title: "Fair by Design", desc: "Every auction runs on a public countdown. The highest bid when the clock hits zero wins." },
  { icon: Globe, title: "Open Marketplace", desc: "Browse listings freely. Only register when you're ready to bid or sell — no obligations." },
];

const howItWorks = [
  { title: "List your item", desc: "Set a title, description, starting price, and how long the auction runs. Add a photo to attract more bidders." },
  { title: "Start the auction", desc: "When you're ready, open the auction to bidders. A countdown timer starts and everyone sees the current price live." },
  { title: "Bids come in live", desc: "Every bid updates the price for all participants in real time. The current leader is always shown." },
  { title: "Auction ends, winner confirmed", desc: "When the clock hits zero, the highest bidder wins. Both buyer and seller are notified immediately." },
];

export default function ProjectPage() {
  return (
    <section className="project-page">
      {/* Hero */}
      <div className="project-hero">
        <div className="project-hero-copy">
          <p className="eyebrow">About BidPulse</p>
          <h1>A marketplace built for real-time, real people.</h1>
          <p className="project-lead">
            BidPulse is a live auction platform where buyers and sellers meet. Whether you're looking for something unique or want to get the best price for an item you own, BidPulse gives you the tools to bid, sell, and win — with complete transparency and no delays.
          </p>
          <div className="button-row">
            <Link className="primary-button" to="/auctions">Explore auctions <ArrowRight size={17} /></Link>
            <Link className="secondary-button" to="/register">Get started free <ArrowRight size={17} /></Link>
          </div>
        </div>
        <div className="project-showcase">
          <div className="showcase-toolbar">
            <span><Globe size={16} /> Marketplace</span>
            <strong>LIVE</strong>
          </div>
          <div className="showcase-item">
            <div className="showcase-image"><Gavel size={36} /></div>
            <div>
              <p style={{ color: "rgba(255,255,255,0.6)", margin: 0, fontSize: 13 }}>Featured auction</p>
              <h2>Vintage Camera</h2>
              <p style={{ color: "rgba(255,255,255,0.68)", margin: 0, fontSize: 14 }}>Leica M3 · Chrome · 1958</p>
            </div>
          </div>
          <div className="showcase-price-row">
            <div>
              <span>Current bid</span>
              <strong>$2,400</strong>
            </div>
            <div>
              <span>Bids placed</span>
              <strong>14</strong>
            </div>
          </div>
          <div className="showcase-feed">
            <div><TrendingUp size={14} /> New bid — $2,400 by Sarah</div>
            <div><Bell size={14} /> James was outbid · notified</div>
            <div><Trophy size={14} /> Leading: Sarah · $2,400</div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="project-section">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Why BidPulse</p>
            <h2>Built on trust, speed, and fairness</h2>
          </div>
        </div>
        <div className="service-grid">
          {values.map(({ icon: Icon, title, desc }) => (
            <div className="card service-card" key={title}>
              <Icon size={22} />
              <strong>{title}</strong>
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="project-flow">
        <div className="project-flow-copy">
          <p className="eyebrow">How it works</p>
          <h2>From listing to winning in four simple steps</h2>
          <p className="muted">
            Whether you're a buyer or a seller, BidPulse is designed to be simple. No learning curve — just create an account and start.
          </p>
          <Link className="secondary-button" to="/auctions" style={{ justifySelf: "flex-start", marginTop: 8 }}>
            Browse live auctions <ArrowRight size={16} />
          </Link>
        </div>
        <div className="project-step-list">
          {howItWorks.map((step, i) => (
            <div className="project-step" key={step.title}>
              <strong>{i + 1}</strong>
              <div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="project-cta">
        <div>
          <p className="eyebrow">Ready to start?</p>
          <h2>Join BidPulse and discover what's on auction right now.</h2>
        </div>
        <div className="button-row">
          <Link className="primary-button" to="/auctions"><Gavel size={18} /> Browse auctions</Link>
          <Link className="secondary-button" to="/register">Create free account <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
