import { useState, type FormEvent } from 'react';
import { LoaderCircle, Phone, RefreshCw } from 'lucide-react';
import WhatsAppIcon from '../ui/WhatsAppIcon';

interface SavedLead {
  id: string;
  fecha: string;
  nombre: string;
  telefono: string;
  correo: string;
}

const ERRORS: Record<string, string> = {
  clave: 'Clave incorrecta.',
  limite: 'Demasiados intentos. Espera 15 minutos.',
  config: 'El panel no está configurado en el servidor (clave o base de datos).'
};

// Número en formato internacional. Los números chilenos escritos sin código de país reciben el 56
const internationalPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  if (phone.trim().startsWith('+')) return digits;
  if (digits.length === 9) return `56${digits}`;
  // 8 dígitos: celular escrito sin el 9 inicial
  if (digits.length === 8) return `569${digits}`;
  return digits;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

export default function LeadsPanel({ brand }: { brand: string }) {
  const [password, setPassword] = useState('');
  const [leads, setLeads] = useState<SavedLead[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/leads', {
        headers: { Authorization: `Bearer ${encodeURIComponent(password)}` }
      });
      const data = (await response.json()) as { ok: boolean; error?: string; leads?: SavedLead[] };
      if (data.ok) setLeads(data.leads ?? []);
      else setError(ERRORS[data.error ?? ''] ?? 'No se pudo cargar la lista.');
    } catch {
      setError('No se pudo cargar la lista.');
    } finally {
      setLoading(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void load();
  };

  const alert = error && (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {error}
    </p>
  );

  if (leads === null) {
    return (
      <form onSubmit={submit} className="mx-auto grid max-w-sm gap-3 rounded-2xl bg-white p-6 shadow-lg">
        <label htmlFor="clave" className="text-sm font-semibold text-slate-700">
          Clave de acceso
        </label>
        <input
          id="clave"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          className="h-12 rounded-xl border border-slate-300 px-4 text-slate-900 outline-none focus:border-slate-600"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-b1 font-semibold text-white"
        >
          {loading && <LoaderCircle size={18} className="animate-spin" />} Entrar
        </button>
        {alert}
      </form>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {leads.length === 1 ? '1 persona inscrita' : `${leads.length} personas inscritas`}
        </p>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Actualizar
        </button>
      </div>
      {alert}
      {leads.length === 0 && (
        <p className="rounded-2xl bg-white p-8 text-center text-slate-600">Todavía nadie ha completado el formulario.</p>
      )}
      <ul className="grid gap-3">
        {leads.map(lead => {
          const phone = internationalPhone(lead.telefono);
          const message = `Hola ${lead.nombre}, te escribimos de ${brand} porque completaste el formulario en nuestra web.`;
          return (
            <li
              key={lead.id}
              className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-words text-lg font-bold text-slate-900">{lead.nombre}</p>
                <p className="break-all text-sm text-slate-600">
                  {lead.telefono} · {lead.correo}
                </p>
                <p className="mt-1 text-xs text-slate-500">{formatDate(lead.fecha)}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <a
                  href={`tel:+${phone}`}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-b1 px-5 text-sm font-semibold text-white"
                >
                  <Phone size={16} aria-hidden="true" /> Llamar
                </a>
                <a
                  href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-wa px-5 text-sm font-semibold text-[#073b1f]"
                >
                  <WhatsAppIcon size={16} /> WhatsApp
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
