import { projects, projectPath, type Project } from './projects';

export function Playground() {
  return (
    <section aria-labelledby="playground">
      <h2 id="playground">Playground</h2>
      <ul className="experiments">
        {projects.map(project => (
          <li key={project.slug}>
            <a href={projectPath(project)}>
              <img src={project.illustration} width="160" height="112" alt="" loading="lazy" />
              <span>{project.action} <span aria-hidden="true">→</span></span>
              <small>{project.name}</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectPage({ project }: { project: Project }) {
  const { Demo, name, url, sourceLabel, question, decision, implementation, evidence, takeaways } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <article className="study">
      <div className="study-links">
        <a href="/#playground"><span aria-hidden="true">← </span>Playground</a>
        <a href={url}>{sourceLabel} <span aria-hidden="true">↗</span></a>
      </div>
      <h1>{name}</h1>
      <p>{question}</p>
      <figure className="simulation" aria-label={`${name} simulation`}>
        <Demo />
      </figure>
      <h2>How it works</h2>
      <p>{decision}</p>
      <p>{implementation}</p>
      <h2>Results</h2>
      <p>{evidence}</p>
      <h2>Takeaways</h2>
      {takeaways.map(text => <p key={text}>{text}</p>)}
      <div className="study-links">
        <a href="/#playground"><span aria-hidden="true">← </span>Playground</a>
        <a href={projectPath(next)}>{next.name} <span aria-hidden="true">→</span></a>
      </div>
    </article>
  );
}
