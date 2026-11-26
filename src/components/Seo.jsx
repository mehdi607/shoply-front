// React 19 remonte <title>, <meta> et <link> dans le <head>.
export default function Seo({ title, description, path, image, noindex, jsonLd }) {
  const site = import.meta.env.VITE_SITE_URL ?? window.location.origin;
  const url = site + path;
  const fullTitle = `${title} | Shoply`;
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}
      {noindex && <meta name="robots" content="noindex" />}
      {jsonLd && (
        <script
          type="application/ld+json"
          // "<" échappé : une donnée contenant </script> ne peut pas sortir de la balise.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
    </>
  );
}
