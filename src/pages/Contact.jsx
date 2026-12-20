import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { inquiriesApi } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import Reveal from '../components/Reveal.jsx';

const initialForm = { name: '', email: '', phone: '', message: '' };

const contactCards = [
  { icon: 'MapPin', label: 'Visit us', value: 'Riyadh, Saudi Arabia', note: 'Demo address — replace with the real store location' },
  { icon: 'Phone', label: 'Call us', value: '+966 50 000 0000', note: 'Sat–Thu, 10:00 AM – 10:00 PM' },
  { icon: 'Mail', label: 'Email', value: 'hello@hanan.sa', note: 'We usually reply within one business day' },
  { icon: 'Clock3', label: 'Support hours', value: '7 days a week', note: 'Order help, warranty and product questions' }
];

const faqItems = [
  { question: 'Do you deliver outside Riyadh?', answer: 'This demo is configured for Saudi-wide delivery. Update the shipping rules in the backend and the copy here for your real coverage.' },
  { question: 'Are the products genuine?', answer: 'Yes. The store workflow includes verified inventory, warranty information and inspected dispatch. Replace demo descriptions with your real sourcing policy.' },
  { question: 'Can I pay online?', answer: 'The current build supports cash on delivery and bank transfer. Add a payment provider such as Stripe, Tap or HyperPay before accepting live card payments.' }
];

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState(initialForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    try {
      await inquiriesApi.create({ type: 'contact', ...form });
      setForm(initialForm);
      setSent(true);
      toast.success('Message sent. Hanan will be in touch.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="contact-page">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow"><Icons.MessageCircle size={14} /> Talk to Hanan</span>
            <h1>We are here to help.</h1>
            <p>Questions about a model, an order, warranty or a bulk purchase? Send a note and the team will get back to you.</p>
          </Reveal>
        </div>
        <div className="page-hero-orb" aria-hidden="true" />
      </section>

      <section className="section contact-section">
        <div className="container contact-grid">
          <Reveal>
            <motion.form className="contact-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="form-section-head"><span>01</span><div><h2>Send a message</h2><p>Tell us what you need and we will take it from there.</p></div></div>
              <div className="form-grid two">
                <label><span>Full name *</span><input name="name" value={form.name} onChange={handleChange} required minLength="2" placeholder="Your name" /></label>
                <label><span>Email address *</span><input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" /></label>
                <label className="full"><span>Phone number</span><input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+966 5x xxx xxxx" /></label>
                <label className="full"><span>Message *</span><textarea name="message" value={form.message} onChange={handleChange} required minLength="5" rows="6" placeholder="How can we help?" /></label>
              </div>
              <button type="submit" className="btn btn-primary btn-large" disabled={sending}>
                {sending ? <><Icons.Loader2 className="spin" size={18} /> Sending...</> : <>Send message <Icons.Send size={17} /></>}
              </button>
              {sent && <p className="form-message success"><Icons.CheckCircle2 size={16} /> Message received. Thank you for reaching out.</p>}
            </motion.form>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="contact-side">
              <div className="map-art">
                <div className="map-grid" />
                <span className="map-pin pin-one"><Icons.MapPin size={18} /></span>
                <span className="map-pin pin-two"><Icons.MapPin size={18} /></span>
                <span className="map-route" />
                <div className="map-label"><strong>Hanan Tech House</strong><small>Riyadh · KSA</small></div>
              </div>
              <div className="contact-cards">
                {contactCards.map((card) => {
                  const Icon = Icons[card.icon] || Icons.Mail;
                  return (
                    <div className="contact-card" key={card.label}>
                      <span><Icon size={19} /></span>
                      <div><small>{card.label}</small><strong>{card.value}</strong><p>{card.note}</p></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>

        <div className="container faq-section">
          <Reveal className="section-heading centered">
            <span className="eyebrow"><Icons.HelpCircle size={14} /> Quick answers</span>
            <h2>Good to know.</h2>
          </Reveal>
          <div className="faq-list">
            {faqItems.map((item, index) => (
              <Reveal key={item.question} delay={index * 0.06}>
                <details>
                  <summary>{item.question}<Icons.Plus size={18} /></summary>
                  <p>{item.answer}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
