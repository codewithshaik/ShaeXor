"""Build the standalone SHÆXOR site from its editable copy."""

from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EMAIL = "admin@shaexor.store"
NAV = (
    ("index.html", "Home"), ("work.html", "Work"), ("services.html", "Services"),
    ("studio.html", "Studio"), ("contact.html", "Contact"),
)
SERVICES = (
    ("Brand strategy", "Positioning, audience research, naming and architecture. Give the brand a clear reason to exist and a voice people can recognize."),
    ("Visual identity", "Logos, typography, color, guidelines and packaging built as a system that works across teams and touchpoints."),
    ("Motion design", "Kinetic identities, title sequences and creative code. Define how the brand moves, from a single gesture to a full sequence."),
    ("Campaigns", "A platform idea designed to travel across film, social, outdoor and live experiences."),
    ("Digital product & web", "Websites, apps, interface design and design systems shaped around how people use them."),
    ("Film & content", "Art direction, film, photography and social-first content from concept through production."),
    ("Experience design", "Retail, events and installations that translate the brand into a space people can enter."),
)
PROCESS = (
    ("Listen closely", "Get close to the brief, the audience and the category. Identify the question worth solving."),
    ("Find the signal", "Set a strategic direction that gives the identity, message and experience something to stand on."),
    ("Make it tangible", "Prototype across mediums and refine the details together until the system holds up."),
    ("Make it matter", "Plan the rollout across channels, document the system and give your team a way to keep using it."),
)
PRICES = (
    ("Brand identity systems", "$125K+", "Strategy, identity, guidelines and launch assets."),
    ("Integrated campaigns", "$225K+", "A campaign platform across film, social, outdoor and live."),
    ("Digital experiences", "$250K+", "A scoped website, product experience or digital design system."),
)
WORK = (
    dict(num="01", slug="after-hours", title="After Hours", lines=("AFTER", "HOURS"), kind="Identity", detail="Brand world · Campaign",
         summary="A brand world for the hours after the city has quieted down.",
         brief="Explore how an independent nightlife brand could build recognition across posters, event spaces and a mobile feed.",
         direction="Typography is the organizing element. Tall stretched letterforms split the frame, sitting in crisp dark space.",
         system="An identity that can be reduced to a line on a flyer or expanded into a room-scale motion sequence. The same rhythm carries into social and outdoor campaign studies."),
    dict(num="02", slug="form-function", title="Form / Function", lines=("FORM /", "FUNCTION"), kind="Identity", detail="Strategy · Art direction",
         summary="A tactile identity study in form, proportion and restraint.",
         brief="Make the typography and proportion do the speaking in an identity concept built around precision and utility.",
         direction="Hard contrast, sculptural negative space and a stretched typographic system. Each layout feels intentionally assembled.",
         system="A consistent grid, measured typography and a concise palette give print, packaging and digital treatments a shared structure."),
    dict(num="03", slug="new-ritual", title="New Ritual", lines=("NEW", "RITUAL"), kind="Digital", detail="Digital experience · Motion",
         summary="A digital experience concept for a quieter moment in the day.",
         brief="Imagine a digital space that makes the next action clear and gives the user room to breathe.",
         direction="A clear typographic focal point, calm transitions and high-contrast spacing give the experience a deliberate pace.",
         system="Short navigation paths, a reusable stretched type system and a motion language that can be expressed just as well in a still frame."),
    dict(num="04", slug="somewhere-else", title="Somewhere Else", lines=("SOMEWHERE", "ELSE"), kind="Campaign", detail="Campaign · Film · Content",
         summary="A campaign study about the feeling of arriving somewhere unfamiliar.",
         brief="Find a central typographic anchor and a story that can travel across stills, short films and large-format placement.",
         direction="Tall condensed display type carries the horizon while leaving negative space for pacing and atmosphere.",
         system="A main film treatment, a set of typographic compositions for outdoor and a shorter sequence of frames for social formats."),
)


MARK = (ROOT / "assets/logo.svg").read_text(encoding="utf-8").strip().replace(' role="img" aria-label="SHÆXOR mark"', ' aria-hidden="true"')


def brand_logo(live=True):
    """The mark and the word. `live` marks are drawn in 3D by assets/logo.js over the flat SVG."""
    attribute = ' data-logo3d="small"' if live else ''
    return f"""<a class="brand" href="index.html" aria-label="SHÆXOR home">
  <span class="brand-emblem"{attribute}>{MARK}</span>
  <span class="brand-wordmark" aria-hidden="true">SHÆ<span class="brand-x">X</span>OR</span>
</a>"""


def mark_section():
    steps = (
        ("Two ideas cross", "Your category on one bar, your product on the other."),
        ("What matches cancels", "The part they share disappears. Nobody remembers the same thing twice."),
        ("What differs stays lit", "The spark in the gap is the one thing only you can say."),
    )
    items = "".join(f'<li><button type="button" data-mark-step aria-pressed="false"><strong>{name}</strong><span>{copy}</span></button></li>' for name, copy in steps)
    return f"""<section class="band mark-band" aria-labelledby="mark-title"><div class="shell mark-layout">
  <div class="mark-stage" data-logo3d="large">{MARK}</div>
  <div class="mark-copy"><h2 id="mark-title">The mark<br>is the idea.</h2>
  <p>⊕ is the sign for XOR. Turn it 45 degrees and its cross becomes the X in SHÆXOR.</p>
  <ol>{items}</ol><button class="mark-play" type="button" data-mark-play hidden>Play it through</button></div>
</div></section>"""


def typo_poster(project):
    line_html = "<br>".join(project["lines"])
    return f"""<div class="typo-poster" aria-label="{e(project['title'])} typographic study">
  <img class="typo-art" src="assets/{project['slug']}.webp" width="722" height="540" alt="" loading="lazy">
  <div class="typo-meta"><span>CONCEPT // {project['num']}</span><strong>{project['kind']}</strong></div>
  <div class="typo-poster-bg" aria-hidden="true">{project['num']}</div>
  <div class="typo-poster-title">{line_html}</div>
  <div class="typo-poster-foot"><span>{e(project['detail'])}</span><span>SHÆXOR SYSTEM</span></div>
</div>"""


def story():
    """Opening of the home page. src/scene.js turns the panels into one 3D scroll story."""
    return """<section class="story" id="story" aria-label="SHÆXOR in motion">
  <div class="story-stage">
    <canvas class="story-canvas" aria-hidden="true"></canvas>
    <div class="story-word" aria-hidden="true"><span>SHÆXOR</span></div>
    <img class="story-portrait" src="assets/shaik-subhani.webp" width="1000" height="897" alt="Portrait of Shaik Subhani in a black shirt and blazer, wearing glasses" fetchpriority="high">
    <div class="story-shade" aria-hidden="true"></div>
    <div class="story-panel story-panel--intro is-on">
      <div class="intro-name">
        <p class="hello">Hello, I’m</p>
        <h1>Shaik<br>Subhani</h1>
        <p class="roles">Founder of ShaeXor<br>and <a href="https://autoaiclipper.com/" target="_blank" rel="noopener">AutoAIClipper</a></p>
        <a class="link portfolio" href="https://mrshaik.shaexor.store/" target="_blank" rel="noopener">See my portfolio</a>
      </div>
      <div class="intro-side">
        <p class="place"><span class="spark" aria-hidden="true"></span>Hyderabad, India</p>
        <p>Strategy, identity, motion and digital experiences for brands with a point of view.</p>
        <div class="actions"><a class="button light" href="work.html">Explore the work</a><a class="link" href="contact.html">Start a project</a></div>
      </div>
    </div>
    <div class="story-panel">
      <h2>Make<br>something<br><span class="aurora-text">matter.</span></h2>
      <p>Most products move in step with everyone else. We find the one move that breaks yours out of the crowd.</p>
    </div>
    <div class="story-panel">
      <h2>Match the<br>crowd and you<br><span class="aurora-text">cancel out.</span></h2>
      <p>Two shapes meet. Where they match, they disappear. Where they differ, they light up. That is XOR, and it is how we look for what only your product can say.</p>
    </div>
    <div class="story-panel">
      <h2>We make<br>people look<br><span class="aurora-text">closer.</span></h2>
      <p>NULL is a concept speaker we invented to show product motion. Scroll to take it apart. Drag to turn it.</p>
      <div class="actions"><a class="button light" href="contact.html">Start a project</a></div>
    </div>
    <div class="story-labels" aria-hidden="true">
      <span data-part="dial">Touch dial</span><span data-part="drivers">Twin drivers</span><span data-part="shell">Woven shell</span><span data-part="base">Weighted base</span>
    </div>
    <button class="story-motion" type="button" hidden>Pause motion</button>
  </div>
</section>"""


def process_band():
    steps = "".join(f"<li><h3>{name}</h3><p>{copy}</p></li>" for name, copy in PROCESS)
    return f"""<section class="band process-band"><div class="shell process-layout">
  <div class="process-main"><h2>Work process</h2><ol class="process-line">{steps}</ol></div>
  <aside class="quote-panel">
    <blockquote>Match the crowd and you cancel out.</blockquote>
    <p class="signature">Shaik</p>
    <a class="link" href="studio.html">Why SHÆXOR?</a>
  </aside>
</div></section>"""


def globe_section():
    return """<section class="band globe-band" id="global-network" aria-label="Global network">
  <div class="shell globe-grid" data-reveal>
    <div class="globe-copy">
      <p class="eyebrow" data-glitch-text>Global footprint</p>
      <h2>Connected across <span class="aurora-text">time zones.</span></h2>
      <p data-text-fade-scroll>Independent strategy, kinetic systems, film and interactive WebGL built with teams across seven creative hubs.</p>
      <div class="globe-hubs">
        <span>New York</span><span>London</span><span>Berlin</span><span>Dubai</span><span>Bengaluru</span><span>Tokyo</span><span>São Paulo</span>
      </div>
    </div>
    <div class="globe-stage">
      <canvas id="connection-globe-canvas" aria-label="Interactive 3D global connection globe"></canvas>
      <div id="globe-tooltip" class="globe-tooltip" hidden></div>
    </div>
  </div>
</section>"""


def write(name, title, desc, current, body, scripts=()):
    links = ''.join(
        f'<a href="{url}"{(" aria-current=" + chr(34) + "page" + chr(34)) if url == current else ""}>{label}</a>'
        for url, label in NAV
    )
    extra = "".join(f'\n<script src="{src}" defer></script>' for src in scripts)
    full_title = f"{title} | SHÆXOR"
    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(full_title)}">
<meta property="og:description" content="{e(desc)}">
<meta name="theme-color" content="#050404">
<link rel="icon" href="assets/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/main.css">
<script src="assets/main.js" defer></script>
<script src="assets/fx.js" defer></script>
<script src="assets/logo.js" defer></script>{extra}
</head>
<body id="top">
<canvas id="kinetic-metal-canvas" aria-hidden="true"></canvas>
<a class="skip" href="#content">Skip to content</a>
<header class="header"><div class="shell header-inner">
  {brand_logo(True)}
  <button class="menu" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
  <nav id="navigation" aria-label="Main navigation">{links}</nav>
</div></header>
<main id="content">{body}{globe_section()}</main>
<footer class="footer"><div class="shell footer-inner">
  {brand_logo(False)}
  <p>Independent creative agency.</p>
  <a href="mailto:{EMAIL}">{EMAIL}</a>
  <a href="#top">Back to top</a>
</div></footer>
</body>
</html>
"""
    (ROOT / name).write_text(page, encoding="utf-8")


def card(project):
    slug = project["slug"]
    return f"""<article class="work-card" data-category="{project['kind']}" data-reveal>
<a href="{slug}.html">
  <div class="work-image" data-water-hover>{typo_poster(project)}</div>
  <div class="work-label"><div><p class="eyebrow">Concept · {project['kind']}</p><h3>{project['title']}</h3></div><span class="project-link">View concept</span></div>
</a></article>"""


def callout(text="Make something matter."):
    return f"""<section class="band invite" data-gradient-bars><div class="shell" data-reveal>
    <p class="eyebrow" data-glitch-text>New business and collaborations</p>
    <h2>{text}</h2><a class="button light" href="contact.html">Start a project</a>
    </div></section>"""


def intro(label, heading, text):
    return f"""<section class="shell page-intro">
    <p class="eyebrow" data-glitch-text>{label}</p><h1>{heading}</h1><p class="intro-copy" data-text-fade-scroll>{text}</p>
    </section>"""


write("index.html", "Independent creative agency", "SHÆXOR builds brand strategy, identity, motion, campaigns and digital experiences for teams with a point of view.", "index.html", f"""
{story()}
<div class="discipline-line"><div class="shell"><span>Strategy</span><span>Identity</span><span>Motion</span><span>Campaigns</span><span>Digital</span></div></div>
<section class="shell block">
  <div class="section-heading" data-reveal><div><p class="eyebrow" data-glitch-text>Concept work</p><h2>Selected <span class="aurora-text">projects</span></h2></div><a class="link" href="work.html">All work</a></div>
  <div class="work-grid">{''.join(card(item) for item in WORK)}</div>
</section>
{process_band()}
<section class="band studio-band" data-misprint-bg><div class="shell studio-feature" data-reveal>
  <div><p class="eyebrow" data-glitch-text>The studio</p><h2>A point of view<br>changes the work.</h2></div>
  <div><p data-text-fade-scroll>SHÆXOR brings strategy, design, film and technology to the same table. We work from the first positioning question through the smallest detail of a launch.</p><a class="link" href="studio.html">Meet the studio</a></div>
</div></section>
{callout("Give your next idea a shape.")}
""", scripts=("assets/scene.js",))
write("work.html", "Selected work", "Explore SHÆXOR's independent identity, digital and campaign concepts, with creative direction and design studies.", "work.html", f"""
{intro("Work", "Worlds with<br><span class='aurora-text'>a point of view.</span>", "Four independent concept studies in identity, digital experiences and campaigns.")}
<section class="shell work-list" aria-label="Creative concepts">
  <div class="filters" aria-label="Filter concepts" role="group" hidden>
    {''.join(f'<button type="button" data-filter="{name}" aria-pressed="{str(name == "All").lower()}">{name}</button>' for name in ("All", "Identity", "Digital", "Campaign"))}
  </div><p id="work-status" class="sr-only" aria-live="polite"></p>
  <div class="work-grid">{''.join(card(item) for item in WORK)}</div>
</section>{callout("Put your brief in motion.")}
""")
for index, item in enumerate(WORK):
    next_item = WORK[(index + 1) % len(WORK)]
    write(f"{item['slug']}.html", item["title"], item["summary"], "work.html", f"""
    {intro('Independent concept · ' + item['detail'], item['title'], item['summary'])}
    <div class="shell case-art" data-water-hover>{typo_poster(item)}</div>
    <section class="shell block case-text" aria-label="Case study details">
    {''.join(f'<div class="editorial-row" data-reveal><h2 data-glitch-text>{heading}</h2><p data-text-fade-scroll>{item[key]}</p></div>' for heading, key in (("The brief", "brief"), ("Creative direction", "direction"), ("The system", "system")))}
    <div class="case-links"><a class="link" href="work.html">All work</a><a class="button light" href="{next_item['slug']}.html">Next concept · {next_item['title']}</a></div>
    </section>{callout()}
    """)

write("services.html", "Services and investment", "Explore SHÆXOR's brand strategy, identity, motion, campaign, web and production services, with indicative engagement starting points.", "services.html", f"""
{intro("Services", "The work<br><span class='aurora-text'>we make.</span>", "From a positioning question to a launch across channels, we scope the team and the work around what your project needs.")}
<section class="shell service-list" aria-label="Capabilities">
{''.join(f'<article class="editorial-row" data-reveal><h2 data-glitch-text>{name}</h2><p data-text-fade-scroll>{copy}</p></article>' for name, copy in SERVICES)}
</section>
<section class="band studio-band" id="investment" data-misprint-bg><div class="shell block">
  <div class="section-heading" data-reveal><div><p class="eyebrow">Investment</p><h2>Starting points.</h2></div></div>
  <p class="intro-copy" data-text-fade-scroll>Indicative starting points in USD. We quote the final engagement after reviewing the brief.</p>
  <div class="price-grid">{''.join(f'<article data-reveal><h3>{name}</h3><strong>{price}</strong><p>{copy}</p></article>' for name, price, copy in PRICES)}</div>
</div></section>{callout("Tell us what you’re building.")}
""")
write("studio.html", "Studio and approach", "Meet SHÆXOR, an independent strategy, design and creative practice, and explore the process from discovery to launch.", "studio.html", f"""
{intro("Studio", "An independent<br><span class='aurora-text'>point of view.</span>", "SHÆXOR is an independent creative agency building brands, films and digital worlds with a clear point of view. We work with teams worldwide.")}
<section class="shell studio-story">
  <blockquote data-text-fade-scroll>“Match the crowd and you cancel out.”</blockquote>
  <div data-reveal><h2>Why SHÆXOR?</h2><p data-text-fade-scroll>XOR, or exclusive or, is true when two inputs differ. It’s an idea about distinction that shows up in how we approach positioning, identity and creative work.</p><a class="link" href="services.html">Explore our capabilities</a></div>
</section>
{mark_section()}
<section class="band studio-band" data-misprint-bg><div class="shell block">
  <div class="section-heading"><div><p class="eyebrow">Approach</p><h2>How we work.</h2></div></div>
  <ol class="process-grid">{''.join(f'<li data-reveal><h3>{name}</h3><p data-text-fade-scroll>{copy}</p></li>' for name, copy in PROCESS)}</ol>
</div></section>{callout()}
""")
write("contact.html", "Start a project", "Contact SHÆXOR about brand strategy, identity, motion, campaigns and digital projects.", "contact.html", f"""
{intro("Contact", "Bring us<br><span class='aurora-text'>a good brief.</span>", "Tell us what you’re working on, what needs to change, and what a good outcome would look like.")}
<section class="shell contact-layout" aria-label="Project inquiry">
 <aside><h2>Email the studio</h2><a class="link email" href="mailto:{EMAIL}">{EMAIL}</a><p data-text-fade-scroll>New business, creative collaborations and projects worldwide.</p><a class="link" href="services.html#investment">View engagement starting points</a></aside>
 <form id="brief" class="brief" data-email="{EMAIL}" hidden>
   <div class="fields"><label>Your name<input required name="name" autocomplete="name"></label>
   <label>Email address<input required name="email" type="email" autocomplete="email"></label></div>
   <div class="fields"><label>What do you need?<select name="service" required><option value="">Choose a service</option>{''.join(f'<option>{e(name)}</option>' for name, _ in SERVICES)}<option>Something else</option></select></label>
   <label>Budget in USD <span>(optional)</span><select name="budget"><option value="">Select a range</option><option>Under $125K</option><option>$125K–$225K</option><option>$225K–$350K</option><option>$350K+</option></select></label></div>
   <label>About your project<textarea name="details" required rows="5" maxlength="1200"></textarea></label>
   <button class="button light" type="submit">Open email draft</button>
   <p id="brief-status" aria-live="polite">Your email app opens with the brief filled in.</p>
 </form>
</section>
""")
