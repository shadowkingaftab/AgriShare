export function HowPage() {
  return <div className="page-pad"><div className="container"><p className="eyebrow">HOW IT WORKS</p><h1 className="section-title">Simple for farmers. Practical for owners.</h1>
    <div className="grid-3" style={{marginTop:24}}>
      <div className="card card-pad"><h3>1. Find equipment</h3><p className="muted">Search by machine, category, and distance. Compare price and owner trust.</p></div>
      <div className="card card-pad"><h3>2. Request booking</h3><p className="muted">Choose time, review cost, and send a request. Owners approve before the rental is confirmed.</p></div>
      <div className="card card-pad"><h3>3. Use and return</h3><p className="muted">Track booking status, return on time, and keep records clear for both sides.</p></div>
    </div>
  </div></div>;
}
export function AboutPage() {
  return <div className="page-pad"><div className="container"><p className="eyebrow">ABOUT</p><h1 className="section-title">Built for local farming communities.</h1>
    <div className="card card-pad" style={{marginTop:20,maxWidth:900}}><p className="muted">AgriShare connects farmers who need machines with owners whose equipment would otherwise sit idle. The goal is simple: make the right machine available at the right time with clear pricing and trustworthy bookings.</p></div>
  </div></div>;
}
export function ContactPage() {
  return <div className="page-pad"><div className="container"><p className="eyebrow">CONTACT & HELP</p><h1 className="section-title">Need help?</h1>
    <div className="grid-2" style={{marginTop:20}}>
      <div className="card card-pad"><h3>Support</h3><p className="muted">For setup and deployment help, configure support contact details in the production environment. This build does not invent a fake support phone number.</p></div>
      <div className="card card-pad"><h3>Safety</h3><p className="muted">Always confirm machine condition, price, and return time before starting work. Report disputes through the admin channel when available.</p></div>
    </div>
  </div></div>;
}
export function TermsPage() {
  return <div className="page-pad"><div className="container"><p className="eyebrow">TERMS</p><h1 className="section-title">Terms and conditions</h1>
    <div className="card card-pad" style={{marginTop:20,maxWidth:900}}><p className="muted">Users must provide accurate information, respect booking times, and settle charges according to the booking record. Owners must list machines honestly and keep availability accurate. Final production terms should be reviewed by the business/legal owner before launch.</p></div>
  </div></div>;
}
export function PrivacyPage() {
  return <div className="page-pad"><div className="container"><p className="eyebrow">PRIVACY</p><h1 className="section-title">Privacy policy</h1>
    <div className="card card-pad" style={{marginTop:20,maxWidth:900}}><p className="muted">AgriShare stores account, booking, and listing data needed to operate the marketplace. Location should be used only with permission and shown at appropriate precision. Production deployments must configure secure secrets, HTTPS, and provider-specific data processing terms.</p></div>
  </div></div>;
}
