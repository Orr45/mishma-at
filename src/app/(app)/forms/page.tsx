import Link from 'next/link';
import { saveForm } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import { Empty, Expander, Field } from '@/components/sections';
import { card, input } from '@/components/ui';
import { getForms, getActiveSoldiers } from '@/lib/data';

export default async function FormsPage() {
  const [forms, soldiers] = await Promise.all([getForms(), getActiveSoldiers()]);
  return (
    <>
      <h1 className="text-2xl font-bold">טפסים</h1>
      <Expander title="טופס חדש" open={!forms.length}>
        <ActionForm action={saveForm} submit="הוספה" reset>
          <Field label="שם הטופס"><input name="title" required placeholder="למשל: הצהרת בריאות" className={input} /></Field>
        </ActionForm>
      </Expander>
      {!forms.length && <Empty>עוד אין טפסים. אחרי שתוסיף טופס תוכל לסמן מי מילא אותו.</Empty>}
      <div className="space-y-2">
        {forms.map((f) => (
          <Link key={f.id} href={`/forms/${f.id}`} className={`${card} flex items-center gap-4 hover:bg-card-hover transition-colors`}>
            <span className="min-w-0 flex-1 text-lg font-semibold break-words">{f.title}</span>
            <span className={`shrink-0 text-sm ${f.filled.length === soldiers.length ? 'text-accent-green' : 'text-muted-foreground'}`}>
              מילאו {f.filled.length} מתוך {soldiers.length}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
