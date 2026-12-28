// Etusivun kärkihankkeiden ainoa sisältölähde on aktiivinen kärkihankeohjelma.
const programUrl = new URL('../karkihankkeet/data/karkiohjelma.json', import.meta.url);
const accents = {
  'etela-kymenlaakso': '#bc7752',
  'etela-savo': '#598d71',
  'oulu-kemi': '#846f9b'
};

export function projectChoices(program) {
  if (!program || !Array.isArray(program.projects)) throw new TypeError('Hankeohjelma puuttuu');
  const seen = new Set();
  const projects = program.projects.map(project => {
    if (!project || typeof project.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id) ||
        typeof project.title !== 'string' || !project.title.trim() ||
        typeof project.region !== 'string' || !project.region.trim() || seen.has(project.id)) {
      throw new TypeError('Virheellinen hankeohjelma');
    }
    seen.add(project.id);
    return {
      id: project.id,
      title: project.title.trim(),
      region: project.region.trim(),
      href: 'karkihankkeet/' + project.id + '.html',
      accent: accents[project.id] || '#64748b'
    };
  });
  const period = typeof program.period === 'string' ? program.period.trim() : '';
  return { projects, heading: projects.length + (projects.length === 1 ? ' alueellinen kärkihanke' : ' alueellista kärkihanketta') + (period ? ' · ' + period : '') };
}

let programPromise;
function loadProgram(fetcher) {
  if (!programPromise) {
    programPromise = Promise.resolve().then(() => fetcher(programUrl, { cache: 'no-cache' }))
      .then(response => {
        if (!response.ok) throw new Error('Hankeohjelmaa ei saatu');
        return response.json();
      }).then(projectChoices).catch(error => {
        programPromise = undefined;
        throw error;
      });
  }
  return programPromise;
}

export async function mountProjects(panel, fetcher = globalThis.fetch) {
  try {
    const { projects, heading } = await loadProgram(fetcher);
    if (!panel.isConnected) return false;
    const grid = panel.querySelector('#home-projects-grid');
    const headingEl = panel.querySelector('#home-projects-heading');
    if (!grid || !headingEl) return false;
    const document = panel.ownerDocument;
    const fragment = document.createDocumentFragment();
    for (const project of projects) {
      const link = document.createElement('a');
      link.className = 'home-project-link';
      link.href = project.href;
      link.style.setProperty('--project-accent', project.accent);
      const copy = document.createElement('span');
      copy.className = 'home-project-copy';
      const region = document.createElement('span');
      region.className = 'home-project-region';
      region.textContent = project.region;
      const title = document.createElement('span');
      title.className = 'home-project-title';
      title.textContent = project.title;
      copy.append(region, title);
      const arrow = document.createElement('span');
      arrow.className = 'home-project-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      link.append(copy, arrow);
      fragment.append(link);
    }
    grid.replaceChildren(fragment);
    headingEl.textContent = heading;
    return true;
  } catch {
    // Staattinen ratkaisukartastolinkki jää käytettäväksi, vaikka JSON ei latautuisi.
    return false;
  }
}
