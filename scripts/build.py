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


SCENES = {  # one image per service on the home page
    "Brand strategy": ("hero.webp", "A folded ribbon of polished steel"),
    "Visual identity": ("scene-cards.webp", "A stack of black business cards with SHÆXOR in white foil"),
    "Motion design": ("scene-parts.webp", "A black speaker lifted apart into its parts"),
    "Campaigns": ("scene-billboard.webp", "A lit SHÆXOR billboard in a dark concrete hall"),
    "Digital product & web": ("scene-phone.webp", "A black phone showing SHÆXOR, Make something matter"),
    "Film & content": ("somewhere-else.webp", "A mirrored wall beside an empty desert road"),
    "Experience design": ("after-hours.webp", "Light beams crossing a vaulted hall"),
}
SHORT = {
    "Brand strategy": "A clear reason to exist.", "Visual identity": "A system people recognize.",
    "Motion design": "How the brand moves.", "Campaigns": "One idea, everywhere it needs to be.",
    "Digital product & web": "Sites and apps that feel considered.", "Film & content": "From first concept to final cut.",
    "Experience design": "Brands you can walk into.",
}
CLIPPER = '<a href="https://autoaiclipper.com/" target="_blank" rel="noopener">AutoAIClipper</a>'
PORTFOLIO = '<a class="link" href="https://mrshaik.shaexor.store/" target="_blank" rel="noopener">Portfolio</a>'


def brand_logo():
    return '<a class="brand" href="index.html">SHÆXOR</a>'


def art(project, lazy=True):
    return f'<img src="assets/{project["slug"]}.webp" width="722" height="540" alt=""{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""}>'


def film(name, width, height, label):
    """A silent loop. main.js plays it only while it is on screen."""
    return f"""<div class="film film--{name}">
      <video data-film poster="assets/film-{name}.webp" width="{width}" height="{height}" muted loop playsinline preload="none" aria-label="{label}"><source src="assets/film-{name}.mp4" type="video/mp4"></video>
      <button class="film-toggle" type="button" hidden>Pause</button>
    </div>"""


def hero():
    return f"""<section class="hero" aria-labelledby="hero-title">
  {film("word", 1504, 528, "The name SHÆXOR in glossy black lettering as light passes across it")}
  <img class="hero-portrait" src="assets/shaik-subhani.webp" width="1000" height="897" alt="Shaik Subhani, founder of ShaeXor" fetchpriority="high">
  <div class="shell hero-copy">
    <p class="founder"><strong>Shaik Subhani</strong><span>Founder, ShaeXor and {CLIPPER}</span>{PORTFOLIO}</p>
    <div class="hero-lead"><h1 id="hero-title">Make something matter.</h1>
    <p>Strategy, identity, motion and digital for brands with a point of view.</p>
    <a class="button" href="contact.html">Start a project</a></div>
  </div>
</section>"""


def service_rail():
    cards = "".join(f"""<li><a href="services.html"><img src="assets/{SCENES[name][0]}" alt="{SCENES[name][1]}" width="800" height="1000" loading="lazy"><h3>{e(name)}</h3><p>{SHORT[name]}</p></a></li>""" for name, _ in SERVICES)
    return f"""<section class="section rail-section" aria-labelledby="services-title">
  <div class="shell section-heading"><h2 id="services-title">What we make</h2>
  <div class="rail-buttons" hidden><button type="button" data-rail="-1" aria-label="Previous services">Back</button><button type="button" data-rail="1" aria-label="More services">Next</button></div></div>
  <ul class="rail" tabindex="0" aria-label="Services">{cards}</ul>
</section>"""


def process():
    return f"""<section class="section shell" aria-labelledby="process-title"><h2 id="process-title">How we work</h2>
  <ol class="process">{"".join(f"<li><h3>{name}</h3><p>{copy}</p></li>" for name, copy in PROCESS)}</ol></section>"""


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
<meta name="theme-color" content="#000000">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/ShaexorTall.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/main.css">
<script src="assets/main.js" defer></script>
</head>
<body id="top">
<a class="skip" href="#content">Skip to content</a>
<header class="header"><div class="shell header-inner">
  {brand_logo()}
  <button class="menu" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
  <nav id="navigation" aria-label="Main navigation">{links}</nav>
</div></header>
<main id="content">{body}</main>
<footer class="footer"><div class="shell footer-inner">
  {brand_logo()}
  <p>Independent creative agency<br>Hyderabad, India</p>
  <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>
  <a class="link" href="#top">Back to top</a>
</div></footer>
</body>
</html>
"""
    (ROOT / name).write_text(page, encoding="utf-8")


def card(project):
    return f"""<article class="work-card" data-category="{project['kind']}"><a href="{project['slug']}.html">
  {art(project)}<div class="work-label"><h3>{project['title']}</h3><p>{project['kind']} concept</p></div></a></article>"""


def callout(text="Tell us what you’re building."):
    return f"""<section class="closing" aria-labelledby="closing-title">
  <div class="closing-scene"><img src="assets/scene-hall.webp" width="1920" height="1080" alt="A lit SHÆXOR billboard in a dark concrete hall" loading="lazy"></div>
  <div class="shell"><h2 id="closing-title">{text}</h2><a class="button" href="contact.html">Start a project</a></div>
</section>"""


def intro(heading, text):
    return f"""<section class="shell page-intro"><h1>{heading}</h1><p class="intro-copy">{text}</p></section>"""


def rows(items):
    return "".join(f'<div class="row"><h2>{e(heading)}</h2><p>{copy}</p></div>' for heading, copy in items)


write("index.html", "Independent creative agency", "SHÆXOR builds brand strategy, identity, motion, campaigns and digital experiences for teams with a point of view.", "index.html", f"""
{hero()}
<section class="shell statement"><p><span>Most products move in step with everyone else.</span> We find the one move that sets yours apart.</p></section>
<section class="shell section" aria-labelledby="work-title">
  <div class="section-heading"><h2 id="work-title">Selected work</h2><a class="link" href="work.html">All work</a></div>
  <div class="work-grid">{''.join(card(item) for item in WORK)}</div>
</section>
<section class="product" aria-labelledby="product-title"><div class="shell product-inner">
  {film("speaker", 720, 900, "A black speaker lifts apart into five parts and closes again")}
  <div><h2 id="product-title">Show what’s inside.</h2><p>One short 3D film can explain a product faster than a page of text. This is NULL, a concept speaker we designed to show how we do it.</p><a class="link" href="services.html">See our services</a></div>
</div></section>
{service_rail()}
{process()}
{callout()}
""")
write("work.html", "Selected work", "Explore SHÆXOR's independent identity, digital and campaign concepts, with creative direction and design studies.", "work.html", f"""
{intro("Selected work", "Four independent concept studies in identity, digital experiences and campaigns.")}
<section class="shell work-list" aria-label="Creative concepts">
  <div class="filters" aria-label="Filter concepts" role="group" hidden>
    {''.join(f'<button type="button" data-filter="{name}" aria-pressed="{str(name == "All").lower()}">{name}</button>' for name in ("All", "Identity", "Digital", "Campaign"))}
  </div><p id="work-status" class="sr-only" aria-live="polite"></p>
  <div class="work-grid">{''.join(card(item) for item in WORK)}</div>
</section>{callout()}
""")
for index, item in enumerate(WORK):
    next_item = WORK[(index + 1) % len(WORK)]
    write(f"{item['slug']}.html", item["title"], item["summary"], "work.html", f"""
    {intro(item['title'], item['summary'])}
    <div class="shell case-art">{art(item, lazy=False)}</div>
    <section class="shell section" aria-label="Case study details">
    {rows((("The brief", item["brief"]), ("Creative direction", item["direction"]), ("The system", item["system"])))}
    <div class="case-links"><a class="link" href="work.html">All work</a><a class="button" href="{next_item['slug']}.html">Next: {next_item['title']}</a></div>
    </section>{callout()}
    """)

write("services.html", "Services and investment", "Explore SHÆXOR's brand strategy, identity, motion, campaign, web and production services, with indicative engagement starting points.", "services.html", f"""
{intro("What we make", "From a positioning question to a launch across channels, we scope the team and the work around what your project needs.")}
<section class="shell" aria-label="Capabilities">{rows(SERVICES)}</section>
<section class="shell section" id="investment" aria-labelledby="investment-title"><h2 id="investment-title">Starting points</h2>
  <p class="intro-copy">Indicative prices in USD. We quote the final engagement after reviewing the brief.</p>
  <div class="prices">{''.join(f'<article><h3>{name}</h3><strong>{price}</strong><p>{copy}</p></article>' for name, price, copy in PRICES)}</div>
</section>{callout()}
""")
write("studio.html", "Studio and approach", "Meet SHÆXOR, an independent strategy, design and creative practice, and explore the process from discovery to launch.", "studio.html", f"""
{intro("An independent point of view", "SHÆXOR is a creative agency building brands, films and digital worlds. We bring strategy, design, film and technology to the same table.")}
<section class="shell person" aria-labelledby="founder-title">
  <img src="assets/shaik-subhani.webp" width="1000" height="897" alt="Shaik Subhani in a black shirt and blazer, wearing glasses">
  <div><h2 id="founder-title">Shaik Subhani</h2><p>Founder of ShaeXor and {CLIPPER}.<br>Based in Hyderabad, India.</p>{PORTFOLIO}</div>
</section>
<section class="shell statement"><p><span>XOR is true only when two things differ.</span> Match the crowd and you cancel out.</p></section>
{process()}{callout()}
""")
write("contact.html", "Start a project", "Contact SHÆXOR about brand strategy, identity, motion, campaigns and digital projects.", "contact.html", f"""
{intro("Start a project", "Tell us what you’re working on, what needs to change, and what a good outcome would look like.")}
<section class="shell contact-layout" aria-label="Project inquiry">
 <aside><h2>Email the studio</h2><a class="link email" href="mailto:{EMAIL}">{EMAIL}</a><p>New business, creative collaborations and projects worldwide.</p><a class="link" href="services.html#investment">See starting prices</a></aside>
 <form id="brief" class="brief" data-email="{EMAIL}" hidden>
   <div class="fields"><label>Your name<input required name="name" autocomplete="name"></label>
   <label>Email address<input required name="email" type="email" autocomplete="email"></label></div>
   <div class="fields"><label>What do you need?<select name="service" required><option value="">Choose a service</option>{''.join(f'<option>{e(name)}</option>' for name, _ in SERVICES)}<option>Something else</option></select></label>
   <label>Budget in USD (optional)<select name="budget"><option value="">Select a range</option><option>Under $125K</option><option>$125K–$225K</option><option>$225K–$350K</option><option>$350K+</option></select></label></div>
   <label>About your project<textarea name="details" required rows="5" maxlength="1200"></textarea></label>
   <button class="button" type="submit">Open email draft</button>
   <p id="brief-status" aria-live="polite">Your email app opens with the brief filled in.</p>
 </form>
</section>
""")
