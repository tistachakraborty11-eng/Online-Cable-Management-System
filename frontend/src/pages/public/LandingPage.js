import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  const plans = [
    { name: 'Basic Plan', price: 199, channels: '100+', validity: '30 Days', features: ['100+ Channels', 'SD Quality', 'Free Installation', '24/7 Support'], badge: null },
    { name: 'Standard Plan', price: 349, channels: '200+', validity: '30 Days', features: ['200+ Channels', 'HD Quality', 'Free Installation', '24/7 Support', 'Sports Pack'], badge: 'Popular' },
    { name: 'Premium Plan', price: 499, channels: '300+', validity: '30 Days', features: ['300+ Channels', 'Full HD', 'Free Installation', '24/7 Support', 'Sports Pack', 'International'], badge: null },
    { name: 'Family Plan', price: 699, channels: '400+', validity: '30 Days', features: ['400+ Channels', '4K Ultra HD', 'Free Installation', 'Priority Support', 'Sports Pack', 'Kids Pack'], badge: 'Best Value' }
  ];

  const services = [
    { icon: '📡', title: 'Cable TV Services', desc: 'High-quality cable TV with 100+ channels in crystal clear HD quality.' },
    { icon: '💳', title: 'Online Payments', desc: 'Pay your cable bills online securely and get instant confirmation.' },
    { icon: '🔧', title: '24/7 Support', desc: 'Round-the-clock customer support for all your cable service needs.' },
    { icon: '📱', title: 'Easy Management', desc: 'Manage your subscription, payments, and complaints from anywhere.' },
    { icon: '🔄', title: 'Easy Renewal', desc: 'Renew your subscription with just a few clicks. Never miss your favorite shows.' },
    { icon: '📊', title: 'Usage Tracking', desc: 'View your subscription history, payment records, and account details.' },
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-icon">📡</div>
          <span>OCMS</span>
        </div>
        <div className="navbar-links">
          <span className="nav-link" onClick={() => scrollTo('home')}>Home</span>
          <span className="nav-link" onClick={() => scrollTo('about')}>About</span>
          <span className="nav-link" onClick={() => scrollTo('services')}>Services</span>
          <span className="nav-link" onClick={() => scrollTo('plans')}>Plans</span>
          <span className="nav-link" onClick={() => scrollTo('contact')}>Contact</span>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/login')}>Login</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/register')}>Register</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge">
            <span>📡</span> Online Cable Management System
          </div>
          <h1>Manage Your Cable Services <span>Easily</span></h1>
          <p>A complete platform to manage your cable TV subscriptions, payments, and complaints — all in one place. Fast, secure, and hassle-free.</p>
          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => navigate('/register')}>Get Started →</button>
            <button className="btn-hero-outline" onClick={() => navigate('/login')}>Login to Account</button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><h3>500+</h3><p>Happy Customers</p></div>
          <div className="hero-stat"><h3>4</h3><p>Cable Plans</p></div>
          <div className="hero-stat"><h3>24/7</h3><p>Support</p></div>
          <div className="hero-stat"><h3>99%</h3><p>Uptime</p></div>
        </div>
      </section>

      {/* About */}
      <section className="section" id="about">
        <div className="section-header">
          <h2>About <span>OCMS</span></h2>
          <p>The Online Cable Management System (OCMS) is designed to simplify cable television service management. Customers can register, subscribe, pay, and raise complaints online.</p>
        </div>
      </section>

      {/* Services */}
      <section className="section section-alt" id="services">
        <div className="section-header">
          <h2>Our <span>Services</span></h2>
          <p>Everything you need to manage your cable services in one place.</p>
        </div>
        <div className="services-grid">
          {services.map((s, i) => (
            <div key={i} className="service-card">
              <div className="service-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="section" id="plans">
        <div className="section-header">
          <h2>Available <span>Cable Plans</span></h2>
          <p>Choose the best plan that suits your entertainment needs.</p>
        </div>
        <div className="plans-section">
          <div className="plans-grid">
            {plans.map((plan, i) => (
              <div key={i} className={`plan-card ${plan.badge === 'Popular' ? 'featured' : ''}`}>
                {plan.badge && <div className="plan-badge">{plan.badge}</div>}
                <div className="plan-header">
                  <div className="plan-name">{plan.name}</div>
                  <div className="plan-price"><sup>₹</sup>{plan.price}<sub>/mo</sub></div>
                  <div className="plan-validity">{plan.validity}</div>
                  <div className="plan-channels">{plan.channels} Channels</div>
                </div>
                <div className="plan-body">
                  <ul className="plan-features">
                    {plan.features.map((f, j) => (
                      <li key={j}><span className="check">✓</span>{f}</li>
                    ))}
                  </ul>
                  <button className="btn btn-primary btn-block" onClick={() => navigate('/register')}>Subscribe Now</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section section-alt">
        <div className="section-header">
          <h2>Why <span>Choose Us</span></h2>
          <p>We provide the best cable management experience.</p>
        </div>
        <div className="why-grid">
          {[
            { icon: '🛡️', title: 'Secure Platform', desc: 'Your data is protected with industry-standard security.' },
            { icon: '⚡', title: 'Fast & Reliable', desc: 'Lightning-fast service with 99% uptime guarantee.' },
            { icon: '💰', title: 'Best Prices', desc: 'Affordable plans starting at just ₹199/month.' },
            { icon: '📞', title: '24/7 Support', desc: 'Our team is available around the clock.' },
            { icon: '🔄', title: 'Easy Renewal', desc: 'Renew your plan with a single click.' },
          ].map((w, i) => (
            <div key={i} className="why-item">
              <div className="why-icon">{w.icon}</div>
              <h4>{w.title}</h4>
              <p>{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="contact-section" id="contact">
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Contact Information</h2>
        <p style={{ opacity: 0.8 }}>Get in touch with us for any queries or support.</p>
        <div className="contact-grid">
          <div className="contact-item"><h4>📍 Address</h4><p>OCMS Head Office, New Delhi - 110001</p></div>
          <div className="contact-item"><h4>📞 Phone</h4><p>+91 98000 00000</p></div>
          <div className="contact-item"><h4>📧 Email</h4><p>support@ocms.com</p></div>
          <div className="contact-item"><h4>🕐 Hours</h4><p>24/7 Available</p></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© 2024 Online Cable Management System (OCMS). All rights reserved.</p>
      </footer>
    </div>
  );
}
