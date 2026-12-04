import {
  Actions,
  Go,
  Header,
  Icon,
  Label,
  Panel,
  tradeIcon,
} from "@/components/harisgrid/ui";
export default function Home() {
  return (
    <>
      <Header home />
      <main id="main" className="landing">
        <div className="landing-grid">
          <section className="welcome">
            <Label>Bengaluru / Worker cooperative</Label>
            <h1>
              Skilled hands.
              <br />
              Closer to home.
            </h1>
            <p>
              Book a verified local worker. See who is coming, what the job
              costs and how much the worker takes home.
            </p>
            <Actions>
              <Go primary to="/customer/home">
                Find a worker <span aria-hidden="true">→</span>
              </Go>
              <Go to="/customer/tracking">Track a booking</Go>
            </Actions>
          </section>
          <section
            className="pay-sheet"
            aria-label="How the service base is shared"
          >
            <div className="sheet-line">
              <span>HarisGrid / Pay sheet</span>
              <span>01—04</span>
            </div>
            <strong>80%</strong>
            <h2>of the service base goes to labour.</h2>
            <div className="split-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <p>₹640 labour on an ₹800 service base</p>
            <div className="split-key">
              Cooperative 10%　Welfare 6%　Platform 4%
            </div>
          </section>
          <section className="service-band">
            <h2>Browse services</h2>
            <div className="service-chips">
              {["Electrical", "Plumbing", "Solar", "Cooling", "Carpentry"].map(
                (t) => (
                  <Go key={t} to={"/customer/home?trade=" + t}>
                    <span className="icon-well">
                      <Icon name={tradeIcon[t]} />
                    </span>
                    {t}
                  </Go>
                ),
              )}
            </div>
            <Go to="/customer/home">View all services</Go>
          </section>
          <div className="landing-bottom">
            <Panel label="Worker owned" title="From your local society">
              <p>
                Workers own their societies. Local committees verify their
                credentials, coordinate bookings and manage the welfare fund.
              </p>
              <Go to="/cooperative">How the cooperative works</Go>
            </Panel>
            <Panel tone="sand" label="For members and teams">
              <Go to="/workspaces">Open your workspace</Go>
            </Panel>
          </div>
        </div>
      </main>
    </>
  );
}
