import { useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import { LEGAL_PAGES } from '../data/legal';
import NotFound from './NotFound';

export default function Info() {
  const { slug } = useParams();
  const page = LEGAL_PAGES.find((p) => p.slug === slug);
  if (!page) return <NotFound />;
  return (
    <article className="legal">
      <Seo title={page.title} description={`${page.title} de la boutique Shoply.`} path={`/infos/${page.slug}`} />
      <h1>{page.title}</h1>
      {page.sections.map(([heading, text]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
        </section>
      ))}
    </article>
  );
}
