import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiShield, FiTruck, FiHeadphones } from "react-icons/fi";

export default function HeroSection() {
  return (
    <section className="sboy-hero">
      <div className="sboy-hero-photo" />
      <div className="sboy-hero-glass">
        <span className="sboy-eyebrow">WELCOME TO SBOY</span>
        <h1>Elevate Your<br /><em>Style</em></h1>
        <p>Premium fashion. Modern design.<br />For every occasion.</p>
        <Link to="/products" className="sboy-primary">Shop Now <FiArrowRight /></Link>
        <div className="sboy-hero-dots"><i /><i /><i /><i /></div>
      </div>
      <div className="sboy-hero-script">Fashion<br />Lives Here</div>
      <div className="sboy-hero-side"><FiTruck /><span>Free shipping over $60</span><FiShield /><span>Easy returns</span><FiHeadphones /></div>
    </section>
  );
}
