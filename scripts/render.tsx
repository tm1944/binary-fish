import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { App } from '../src/App';
import { PROFILE } from '../src/data/portfolio';
import { projectPath, projects } from '../src/playground/projects';

export function renderPages(origin: string) {
  const { name, role, links } = PROFILE;
  return [undefined, ...projects].map(project => {
    const pathname = project ? projectPath(project) : '/';
    const url = origin + pathname;
    const title = project ? `${project.name} — ${name}` : `${name} — ${role}`;
    const description = project
      ? `${project.name} ${project.summary}`
      : 'Tallal Mohar is a software engineer in Vancouver studying computer science at Simon Fraser University. Explore his work in distributed systems and AI infrastructure.';
    const image = `${origin}${pathname}preview.png`;
    const imageAlt = project ? `${project.name} by ${name}` : `${name}, ${role}, with an etched salmon and Vancouver’s North Shore at sunrise`;
    const schema = project
      ? { '@type': 'Article', headline: project.name, author: { '@type': 'Person', name, url: origin + '/' } }
      : { '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name, jobTitle: role, sameAs: [links.github, links.linkedin] } };

    const head = renderToStaticMarkup(
      <>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content={project ? 'article' : 'website'} />
        <meta property="og:site_name" content={name} />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={imageAlt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <meta name="twitter:image:alt" content={imageAlt} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org', ...schema, url, description, image,
        })}</script>
      </>
    );

    return { pathname, head, content: renderToString(<App project={project} />) };
  });
}
