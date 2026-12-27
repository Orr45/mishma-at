import { MessageCircle } from 'lucide-react';
import { notFound } from 'next/navigation';
import { deleteForm, saveForm, setFilled } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import DeleteButton from '@/components/DeleteButton';
import CheckRow from '@/components/CheckRow';
import { Empty, Expander, Field } from '@/components/sections';
import { input, list, title } from '@/components/ui';
import { getForms, getActiveSoldiers } from '@/lib/data';

export default async function FormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [forms, soldiers] = await Promise.all([getForms(), getActiveSoldiers()]);
  const form = forms.find((f) => f.id === id);
  if (!form) notFound();
  const missing = soldiers.filter((s) => !form.filled.includes(s.id));
  const report = [`*${form.title}*`, `עוד לא מילאו (${missing.length}):`, ...missing.map((s, i) => `${i + 1}. ${s.full_name}`)].join('\n');

  return (
    <>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 break-words">
          <h1 className={title}>{form.title}</h1>
          <p className="text-muted-foreground">מילאו {soldiers.length - missing.length} מתוך {soldiers.length}</p>
        </div>
        <DeleteButton action={deleteForm} id={id} label="מחיקת הטופס" />
      </div>
      <Expander title="שינוי שם">
        <ActionForm action={saveForm} submit="שמירה">
          <input type="hidden" name="id" value={id} />
          <Field label="שם הטופס"><input name="title" required defaultValue={form.title} className={input} /></Field>
        </ActionForm>
      </Expander>
      {missing.length > 0 && (
        <a href={`https://wa.me/?text=${encodeURIComponent(report)}`} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-2 min-h-11 px-3 rounded-full text-sm font-medium text-link hover:bg-card">
          <MessageCircle className="w-5 h-5" />שליחת מי שלא מילא בוואטסאפ
        </a>
      )}
      {!soldiers.length && <Empty>אין עדיין חיילים ברשימה.</Empty>}
      <ul className={list}>
        {soldiers.map((s) => <CheckRow key={s.id} action={setFilled.bind(null, id, s.id)} label={s.full_name} checked={form.filled.includes(s.id)} yes="מילא" no="לא מילא" />)}
      </ul>
    </>
  );
}
