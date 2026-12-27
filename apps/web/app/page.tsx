import Link from "next/link";

export default function Home() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center text-center">
        <div className="col-lg-8">
          <h1 className="display-5 fw-bold mb-3">Learn the stock market before you risk real money</h1>
          <p className="lead text-muted mb-4">
            FinSEED teaches you how investing and trading actually work, lets you practice with
            ₹1,00,000 in virtual money, and helps you decide — on your own — whether and when to open
            a real account with a regulated broker.
          </p>
          <div className="d-flex gap-2 justify-content-center mb-5">
            <Link href="/signup" className="btn btn-lg" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
              Start learning — it&apos;s free
            </Link>
            <Link href="/academy" className="btn btn-outline-secondary btn-lg">
              Browse the Academy
            </Link>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-4">
        <div className="col-md-4">
          <h5>What FinSEED is</h5>
          <p className="text-muted">
            A structured curriculum, a company explorer, and a paper-trading simulator — built to
            take you from zero knowledge to an informed, confident beginner.
          </p>
        </div>
        <div className="col-md-4">
          <h5>What FinSEED is not</h5>
          <p className="text-muted">
            Not a brokerage. We never execute a real trade, hold real funds, or collect KYC/demat
            details. Every rupee here is virtual.
          </p>
        </div>
        <div className="col-md-4">
          <h5>Where you go next</h5>
          <p className="text-muted">
            When you&apos;re ready, our Real-World Guidance section explains how regulated brokers like
            Zerodha, Groww and Upstox work — so you can choose for yourself.
          </p>
        </div>
      </div>
    </div>
  );
}
