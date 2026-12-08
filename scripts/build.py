"""Build the standalone SHÆXOR site from its editable copy."""

from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EMAIL = "hello@shaik.studio"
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
    dict(slug="after-hours", title="After Hours", kind="Identity", detail="Brand world · Campaign",
         alt="Red and blue laser light inside an underground installation", summary="A brand world for the hours after the city has quieted down.",
         brief="Explore how an independent nightlife brand could build recognition across posters, event spaces and a mobile feed.",
         direction="Light is the organizing element. Thin bands of red and blue split the frame, with type sitting in the available darkness.",
         system="An identity that can be reduced to a line on a flyer or expanded into a room-scale motion sequence. The same rhythm carries into social and outdoor campaign studies."),
    dict(slug="form-function", title="Form / Function", kind="Identity", detail="Strategy · Art direction",
         alt="A brushed metal sculpture meeting cream concrete in hard daylight", summary="A tactile identity study in form, proportion and restraint.",
         brief="Make the materials do some of the speaking in an identity concept built around precision and utility.",
         direction="Hard daylight, sculptural negative space and a compact typographic system. Each layout feels intentionally assembled.",
         system="A consistent grid, measured typography and a concise material palette give print, packaging and image treatments a shared structure."),
    dict(slug="new-ritual", title="New Ritual", kind="Digital", detail="Digital experience · Motion",
         alt="A dark glass orb with an indigo ripple on a studio plinth", summary="A digital experience concept for a quieter moment in the day.",
         brief="Imagine a digital space that makes the next action clear and gives the user room to breathe.",
         direction="A single visual focal point, calm transitions and a restrained palette give the experience a deliberate pace.",
         system="Short navigation paths, a reusable type system and a motion language that can be expressed just as well in a still frame."),
    dict(slug="somewhere-else", title="Somewhere Else", kind="Campaign", detail="Campaign · Film · Content",
         alt="A silver installation beside a desert road at dusk", summary="A campaign study about the feeling of arriving somewhere unfamiliar.",
         brief="Find a central image and a story that can travel across stills, short films and large-format placement.",
         direction="An isolated reflective object catches the last light. The camera and typography leave room for the landscape to carry the mood.",
         system="A main film treatment, a set of image compositions for outdoor and a shorter sequence of frames for social formats."),
)


def write(name, title, desc, current, body):
    links = ''.join(
        f'<a href="{url}"{(" aria-current=" + chr(34) + "page" + chr(34)) if url == current else ""}>{label}</a>'
        for url, label in NAV
    )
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
<meta name="theme-color" content="#141310">
<link rel="stylesheet" href="assets/main.css">
<script src="assets/main.js" defer></script>
</head>
<body id="top">
<a class="skip" href="#content">Skip to content</a>
<header class="header"><div class="shell header-inner">
  <a class="brand" href="index.html" aria-label="SHÆXOR home">SHÆ<span>X</span>OR<span class="brand-mark">™</span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
  <nav id="navigation" aria-label="Main navigation">{links}</nav>
</div></header>
<main id="content">{body}</main>
<footer class="footer"><div class="shell footer-inner">
  <a class="brand" href="index.html" aria-label="SHÆXOR home">SHÆ<span>X</span>OR</a>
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
  <div class="work-image"><img src="assets/{slug}.webp" alt="{project['alt']}" width="722" height="540" loading="lazy"></div>
  <div class="work-label"><div><p class="eyebrow">Concept · {project['kind']}</p><h3>{project['title']}</h3></div><span class="project-link">View concept</span></div>
</a></article>"""


def callout(text="Make something matter."):
    return f"""<section class="band invite"><div class="shell" data-reveal>
    <p class="eyebrow">New business and collaborations</p>
    <h2>{text}</h2><a class="button light" href="contact.html">Start a project</a>
    </div></section>"""


def intro(label, heading, text):
    return f"""<section class="shell page-intro">
    <p class="eyebrow">{label}</p><h1>{heading}</h1><p class="intro-copy">{text}</p>
    </section>"""


write("index.html", "Independent creative agency", "SHÆXOR builds brand strategy, identity, motion, campaigns and digital experiences for teams with a point of view.", "index.html", f"""
<section class="shell hero">
  <div class="hero-copy"><p class="eyebrow"><span class="signal"></span> Independent creative agency</p>
  <h1>MAKE<br>SOMETHING<br><em>MATTER.</em></h1>
  <p>Strategy, identity, motion and digital experiences for brands with a point of view.</p>
  <div class="actions"><a class="button light" href="work.html">Explore the work</a><a class="link" href="contact.html">Start a project</a></div></div>
  <figure class="hero-art"><img src="assets/hero.webp" width="1280" height="960" alt="A folded chrome sculpture with a cobalt blue surface" fetchpriority="high"></figure>
</section>
<div class="discipline-line"><div class="shell"><span>Strategy</span><span>Identity</span><span>Motion</span><span>Campaigns</span><span>Digital</span></div></div>
<section class="shell block">
  <div class="section-heading" data-reveal><div><p class="eyebrow">Concept work</p><h2>Ideas in <em>motion.</em></h2></div><a class="link" href="work.html">All work</a></div>
  <div class="work-grid">{''.join(card(item) for item in WORK[:2])}</div>
</section>
<section class="band studio-band"><div class="shell studio-feature" data-reveal>
  <div><p class="eyebrow">The studio</p><h2>A point of view<br>changes the work.</h2></div>
  <div><p>SHÆXOR brings strategy, design, film and technology to the same table. We work from the first positioning question through the smallest detail of a launch.</p><a class="link" href="studio.html">Meet the studio</a></div>
</div></section>
{callout("Give your next idea a shape.")}
""")
write("work.html", "Selected work", "Explore SHÆXOR's independent identity, digital and campaign concepts, with creative direction and design studies.", "work.html", f"""
{intro("Work", "Worlds with<br><em>a point of view.</em>", "Four independent concept studies in identity, digital experiences and campaigns.")}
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
    <figure class="shell case-art"><img src="assets/{item['slug']}.webp" alt="{item['alt']}" width="722" height="540" fetchpriority="high"></figure>
    <section class="shell block case-text" aria-label="Case study details">
    {''.join(f'<div class="editorial-row" data-reveal><h2>{heading}</h2><p>{item[key]}</p></div>' for heading, key in (("The brief", "brief"), ("Creative direction", "direction"), ("The system", "system")))}
    <div class="case-links"><a class="link" href="work.html">All work</a><a class="button light" href="{next_item['slug']}.html">Next concept · {next_item['title']}</a></div>
    </section>{callout()}
    """)

write("services.html", "Services and investment", "Explore SHÆXOR's brand strategy, identity, motion, campaign, web and production services, with indicative engagement starting points.", "services.html", f"""
{intro("Services", "The work<br><em>we make.</em>", "From a positioning question to a launch across channels, we scope the team and the work around what your project needs.")}
<section class="shell service-list" aria-label="Capabilities">
{''.join(f'<article class="editorial-row" data-reveal><h2>{name}</h2><p>{copy}</p></article>' for name, copy in SERVICES)}
</section>
<section class="band studio-band" id="investment"><div class="shell block">
  <div class="section-heading" data-reveal><div><p class="eyebrow">Investment</p><h2>Starting points.</h2></div></div>
  <p class="intro-copy">Indicative starting points in USD. We quote the final engagement after reviewing the brief.</p>
  <div class="price-grid">{''.join(f'<article data-reveal><h3>{name}</h3><strong>{price}</strong><p>{copy}</p></article>' for name, price, copy in PRICES)}</div>
</div></section>{callout("Tell us what you’re building.")}
""")
write("studio.html", "Studio and approach", "Meet SHÆXOR, an independent strategy, design and creative practice, and explore the process from discovery to launch.", "studio.html", f"""
{intro("Studio", "An independent<br><em>point of view.</em>", "SHÆXOR is an independent creative agency building brands, films and digital worlds with a clear point of view. We work with teams worldwide.")}
<section class="shell studio-story">
  <blockquote data-reveal>“Match the crowd and you cancel out.”</blockquote>
  <div data-reveal><h2>Why SHÆXOR?</h2><p>XOR, or exclusive or, is true when two inputs differ. It’s an idea about distinction that shows up in how we approach positioning, identity and creative work.</p><a class="link" href="services.html">Explore our capabilities</a></div>
</section>
<section class="band studio-band"><div class="shell block">
  <div class="section-heading"><div><p class="eyebrow">Approach</p><h2>How we work.</h2></div></div>
  <ol class="process-grid">{''.join(f'<li data-reveal><h3>{name}</h3><p>{copy}</p></li>' for name, copy in PROCESS)}</ol>
</div></section>{callout()}
""")
write("contact.html", "Start a project", "Contact SHÆXOR about brand strategy, identity, motion, campaigns and digital projects.", "contact.html", f"""
{intro("Contact", "Bring us<br><em>a good brief.</em>", "Tell us what you’re working on, what needs to change, and what a good outcome would look like.")}
<section class="shell contact-layout" aria-label="Project inquiry">
 <aside><h2>Email the studio</h2><a class="link email" href="mailto:{EMAIL}">{EMAIL}</a><p>New business, creative collaborations and projects worldwide.</p><a class="link" href="services.html#investment">View engagement starting points</a></aside>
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
