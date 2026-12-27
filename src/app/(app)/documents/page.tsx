import { DocumentList, Empty, Expander } from '@/components/sections';
import { title } from '@/components/ui';
import UploadForm from '@/components/UploadForm';
import { getDocuments, getSoldiers } from '@/lib/data';

export default async function DocumentsPage() {
  const [documents, soldiers] = await Promise.all([getDocuments(), getSoldiers()]);
  return (
    <>
      <h1 className={title}>מסמכים</h1>
      <Expander title="העלאת מסמך"><UploadForm soldiers={soldiers} /></Expander>
      {documents.length ? <DocumentList items={documents} showName /> : <Empty>עוד לא הועלו מסמכים.</Empty>}
    </>
  );
}
