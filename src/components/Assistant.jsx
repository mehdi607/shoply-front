import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, X } from 'lucide-react';
import { useCatalog, useUser } from '../context/contexts';
import { answer, SUGGESTIONS } from '../lib/assistant';
import { productPath } from '../lib/shop';
import { Price } from './Product.parts';
import ProductImage from './ProductImage';

const WELCOME = { from: 'bot', text: 'Bonjour ! Je suis l’assistant de Shoply. Que cherchez-vous ?' };

export default function Assistant() {
  const products = useCatalog();
  const user = useUser();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const field = useRef(null);
  const list = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const ask = (question) => {
    const q = question.trim();
    if (!q) return;
    setMessages((m) => [...m, { from: 'user', text: q }, { from: 'bot', ...answer(q, { products, user }) }]);
    setInput('');
  };

  const close = () => {
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <>
      {open && (
        <section className="assistant" role="dialog" aria-label="Assistant Shoply" onKeyDown={(e) => e.key === 'Escape' && close()}>
          <header className="row between">
            <div>
              <strong>Assistant Shoply</strong>
              <div className="small muted">Réponses automatiques, sans IA</div>
            </div>
            <button type="button" className="icon-btn" aria-label="Fermer l’assistant" onClick={close}><X size={18} aria-hidden="true" /></button>
          </header>

          <div className="assistant-messages" ref={list} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.from}`}>
                <p>{m.text}</p>
                {m.products && (
                  <div className="assistant-products">
                    {m.products.map((p) => (
                      <Link key={p.id} to={productPath(p)} className="assistant-product" onClick={() => setOpen(false)}>
                        <ProductImage src={p.image} sizes="56px" />
                        <span className="small">{p.name}</span>
                        <Price product={p} className="small" />
                      </Link>
                    ))}
                  </div>
                )}
                {m.link && <Link className="link small" to={m.link.to} onClick={() => setOpen(false)}>{m.link.label}</Link>}
              </div>
            ))}
          </div>

          {messages.length < 3 && (
            <div className="chips assistant-chips">
              {SUGGESTIONS.map((s) => <button key={s} type="button" className="chip" onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}

          <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <input ref={field} className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Votre question…" aria-label="Votre question" maxLength={200} />
            <button className="icon-btn assistant-send" aria-label="Envoyer"><Send size={18} aria-hidden="true" /></button>
          </form>
        </section>
      )}
      <button ref={toggle} type="button" className="assistant-toggle" aria-expanded={open} aria-label={open ? 'Fermer l’assistant' : 'Ouvrir l’assistant'} onClick={() => (open ? close() : setOpen(true))}>
        {open ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>
    </>
  );
}
