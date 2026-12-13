import { IdentityCard } from './components/IdentityCard';
import { Bookshelf } from './components/Bookshelf';
import { ThemeSwitch } from './components/ThemeSwitch';
import { TeamMention, useTeamWave } from './components/TeamMention';
import { ContactCopy } from './components/ContactCopy';
import { PROFILE } from './data/portfolio';
import { Playground, ProjectPage } from './playground/Playground';
import { projects, type Project } from './playground/projects';

const { name, links, email } = PROFILE;

export function App({ project }: { project?: Project }) {
  return (
    <>
      <header id="top">
        <nav aria-label="Portfolio">
          <a href={project ? '/' : '#top'} className="name">{name}</a>
          <a href={links.resumePdf} target="_blank" rel="noreferrer"><span>Resume <small aria-hidden="true">↗</small></span></a>
          <ContactCopy email={email} />
          <ThemeSwitch />
        </nav>
      </header>
      <main>
        {project ? <ProjectPage project={project} /> : <Home />}
        <footer>
          <a href={links.github}>GitHub</a>
          <a href={links.linkedin}>LinkedIn</a>
        </footer>
      </main>
    </>
  );
}

function Home() {
  const interests = useTeamWave();
  return (
    <>
      <h1 className="visually-hidden">{name} — {PROFILE.role}</h1>
      <IdentityCard />
      <p>
        <bdi lang="ur" dir="rtl">سلام!</bdi> I’m Tallal, an American with Pakistani roots.
        I was born in Santa Clara County, California, and now live in Vancouver.
        I study computer science at Simon Fraser University.
      </p>
      <p className="interests" ref={interests}>
        I root for the <span><TeamMention team="sixers">Philadelphia 76ers</TeamMention>,</span>{' '}
        the <span><TeamMention team="cubs">Chicago Cubs</TeamMention>,</span>{' '}
        and the <span><TeamMention team="bears">Chicago Bears</TeamMention>.</span>{' '}
        When I’m not watching a game, I’m usually playing basketball, working out, or reading.
      </p>
      <section aria-labelledby="experience">
        <h2 id="experience">Experience</h2>
        <p>
          At <strong>Planview</strong>, I built a test harness to evaluate how well an AI agent understood the intent
          behind Jira requests for infrastructure changes and flagged violations of security and internal policies.
        </p>
        <p>In January 2027, I’ll join <strong>IBM</strong>’s cloud infrastructure team in Austin.</p>
      </section>
      <section aria-labelledby="projects">
        <h2 id="projects">Selected projects</h2>
        <ul>
          {projects.map(({ slug, name, url, summary }) => (
            <li key={slug}><a href={url}>{name}</a> {summary}</li>
          ))}
        </ul>
      </section>
      <Playground />
      <Bookshelf />
    </>
  );
}
