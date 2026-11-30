import { useState } from 'react';
import { useStore } from '../../context/StoreContext.jsx';
import { repo } from '../../lib/repo/index.js';
import { isValidPhone, normalizePhone } from '../../lib/format.js';

export default function SettingsForm() {
  const { settings, reload } = useStore();
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [message, setMessage] = useState({ text: '', isError: false });

  async function handleSubmit(event) {
    event.preventDefault();
    const phone = normalizePhone(whatsapp);
    if (!isValidPhone(phone)) {
      return setMessage({ text: 'Revisa el número: faltan o sobran dígitos.', isError: true });
    }
    try {
      await repo.saveSettings({ whatsapp: phone });
      await reload();
      setWhatsapp(phone);
      return setMessage({ text: 'Número guardado.', isError: false });
    } catch (cause) {
      console.error(cause);
      return setMessage({ text: 'No se pudo guardar el número.', isError: true });
    }
  }

  return (
    <form className="panel settings" onSubmit={handleSubmit}>
      <h2>WhatsApp de pedidos</h2>
      <label>
        Número que recibe los carritos
        <input type="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
      </label>
      {message.text && (
        <p className={message.isError ? 'error' : 'muted'} role="status">
          {message.text}
        </p>
      )}
      <button type="submit" className="button">
        Guardar número
      </button>
    </form>
  );
}
