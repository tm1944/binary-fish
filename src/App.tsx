import { IdentityCard } from './components/IdentityCard';
import { Bookshelf } from './components/Bookshelf';
import { ThemeSwitch } from './components/ThemeSwitch';
import { TeamMention } from './components/TeamMention';
import { ContactCopy } from './components/ContactCopy';
import { PROFILE } from './data/portfolio';

const { name, links, email } = PROFILE;

export function App() {
  return (
    <>
      <header id="top">
        <nav aria-label="Portfolio">
          <a href="#top" className="name">{name}</a>
          <a href={links.resumePdf} target="_blank" rel="noreferrer"><span>Resume <small aria-hidden="true">↗</small></span></a>
          <ContactCopy email={email} />
          <ThemeSwitch />
        </nav>
      </header>
      <main>
        <IdentityCard />
        <p>
          <bdi lang="ur" dir="rtl">سلام!</bdi> I’m Tallal, an American with Pakistani roots.
          I was born in Santa Clara County, California, and now live in Vancouver.
          I study computer science at Simon Fraser University.
        </p>
        <p>
          I root for the <TeamMention team="sixers">Philadelphia 76ers</TeamMention>, the <TeamMention team="cubs">Chicago Cubs</TeamMention>, and the <TeamMention team="bears">Chicago Bears</TeamMention>.
          When I’m not watching a game, I’m usually playing basketball, working out, or reading.
        </p>
        <section aria-labelledby="experience">
          <h1 id="experience">Experience</h1>
          <p>
            At <strong>Planview</strong>, I built a test harness to evaluate how well an AI agent understood the intent
            behind Jira requests for infrastructure changes and flagged violations of security and internal policies.
          </p>
          <p>In January 2027, I’ll join <strong>IBM</strong>’s cloud infrastructure team in Austin.</p>
        </section>
        <section aria-labelledby="projects">
          <h1 id="projects">Selected projects</h1>
          <ul>
            <li><a href={links.gateway}>Edge AI Gateway &amp; Semantic Rate-Limiter</a> sits between apps and AI models. It reuses answers to similar prompts, limits requests per customer, and switches to a backup model during outages.</li>
            <li><a href={links.apollo}>Apollo</a> schedules jobs across Kubernetes workers and reassigns them when a worker fails. It handled over 100 jobs per second in load tests.</li>
            <li><a href={links.novaNorthshore}>Nova Northshore</a> handles ticket sales, showcase applications, and check-in. It processed over CAD $10,300 in 333 Stripe transactions.</li>
          </ul>
        </section>
        <Bookshelf />
        <footer>
          <a href={links.github}>GitHub</a>
          <a href={links.linkedin}>LinkedIn</a>
        </footer>
      </main>
    </>
  );
}
