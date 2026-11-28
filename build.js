const fs = require("fs");
const path = require("path");
const postsDir = path.join(process.cwd(), "content/posts");
const postsOut = path.join(process.cwd(), "posts");
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function parse(file) {
  const raw = fs.readFileSync(path.join(postsDir,file),"utf8");
  const m = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) { const x=line.match(/^([A-Za-z_]+):\s*(.*)$/); if(x) meta[x[1]]=x[2].trim().replace(/^["']|["']$/g,""); }
  return {slug:file.replace(/\.md$/,""),title:meta.title||file,date:meta.date||"",category:meta.category||"Words & Thoughts",thumbnail:meta.thumbnail||"",body:m[2].trim()};
}
function date(s) { const d=new Date(s); return Number.isNaN(d.getTime())?"":d.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}); }
function card(p) {
  return '<article class="post-card">'+(p.thumbnail?'<img src="'+esc(p.thumbnail)+'" alt="">':"")+
  '<p class="post-category">'+esc(p.category)+'</p><h3><a href="/posts/'+encodeURIComponent(p.slug)+'/">'+esc(p.title)+'</a></h3><p class="post-date">'+esc(date(p.date))+'</p><a class="post-read" href="/posts/'+encodeURIComponent(p.slug)+'/">Read the post →</a></article>';
}
function md(s) {
  return s.split(/\r?\n/).map(line=>{
    const t=line.trim(); if(!t)return "";
    const h=t.match(/^(#{1,3})\s+(.*)$/); if(h){const n=h[1].length;return "<h"+n+">"+esc(h[2])+"</h"+n+">";}
    if(/^[-*]\s+/.test(t))return "<p>• "+esc(t.replace(/^[-*]\s+/,""))+"</p>";
    return "<p>"+esc(t).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>")+"</p>";
  }).join("\n");
}
function page(p) {
  const title=esc(p.title);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+title+' — By Elizabeth Arogbonlo"><title>'+title+' | By Elizabeth Arogbonlo</title><style>:root{--cream:#f8f5ef;--ink:#252525;--coral:#e97860}*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font:17px/1.8 Arial,sans-serif}header,main,footer{padding-left:7%;padding-right:7%}header{padding-top:25px;padding-bottom:25px;border-bottom:1px solid #dedbd4;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}.logo{font:bold 23px Georgia,serif;text-decoration:none;color:inherit}header a:last-child{color:inherit;text-decoration:none}main{max-width:850px;margin:70px auto 100px}.category{text-transform:uppercase;letter-spacing:2px;font-size:12px;color:var(--coral);font-weight:bold}h1{font:normal clamp(40px,7vw,68px)/1.1 Georgia,serif;margin:15px 0}.date{color:#777;font-size:14px;margin-bottom:35px}.article-body p{margin:0 0 22px}.article-body h2,.article-body h3{font-family:Georgia,serif;font-weight:normal}.featured{max-width:100%;height:auto}footer{padding-top:25px;padding-bottom:25px;background:var(--ink);color:white;font-size:12px}</style></head><body><header><a class="logo" href="/">By Elizabeth Arogbonlo.</a><a href="/">← Back to home</a></header><main><p class="category">'+esc(p.category)+'</p><h1>'+title+'</h1><p class="date">'+esc(date(p.date))+'</p>'+(p.thumbnail?'<img class="featured" src="'+esc(p.thumbnail)+'" alt="">':"")+'<article class="article-body">'+md(p.body)+'</article><a href="/">← Back to the homepage</a></main><footer>© 2026 By Elizabeth Arogbonlo · Fashion · Writing · Life · Creativity</footer></body></html>';
}

function readSettings() {
  const file = path.join(process.cwd(), "content/settings/homepage.json");
  if (!fs.existsSync(file)) return {};
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { console.warn("Could not read homepage settings:", e.message); return {}; }
}
function applySettings(html, s) {
  const value = (key, fallback) => esc(s[key] == null ? fallback : s[key]);
  html = html.replace(/<p class="eyebrow">Fashion · Writing · Life · Creativity<\\/p>/, '<p class="eyebrow">' + value("hero_eyebrow", "Fashion · Writing · Life · Creativity") + '</p>');
  html = html.replace(/<h1>A little space for <span>everything<\\/span> that makes me\\.<\\/h1>/, '<h1>' + value("hero_title_before", "A little space for ") + '<span>' + value("hero_title_highlight", "everything") + '</span>' + value("hero_title_after", " that makes me.") + '</h1>');
  html = html.replace(/<p class="intro">[\\s\\S]*?<\\/p>/, '<p class="intro">' + value("hero_intro", "Welcome to my corner of the internet — a collection of style, thoughts, experiences and the things that inspire me along the way.") + '</p>');
  html = html.replace(/<h2 class="section-heading">Words &amp; Thoughts<\\/h2>/, '<h2 class="section-heading">' + value("words_title", "Words & Thoughts") + '</h2>');
  html = html.replace(/<p class="words-tagline">[\\s\\S]*?<\\/p>/, '<p class="words-tagline">' + value("words_tagline", "Notes from my mind, moments from my life.") + '</p>');
  html = html.replace(/<h3>Some thoughts deserve a place beyond the mind\\.<\\/h3>/, '<h3>' + value("words_intro_heading", "Some thoughts deserve a place beyond the mind.") + '</h3>');
  html = html.replace(/(<div class="words-intro">\\s*<h3>[\\s\\S]*?<\\/h3>\\s*)<p>[\\s\\S]*?<\\/p>/, '$1<p>' + value("words_intro_text", "A collection of words, reflections, observations and little pieces of life worth putting into writing.") + '</p>');
  html = html.replace(/<p>I'm Elizabeth — a curious mind with an interest in fashion, storytelling, creativity and the many layers of everyday life\\.<\\/p>/, '<p>' + value("about_intro", "I'm Elizabeth — a curious mind with an interest in fashion, storytelling, creativity and the many layers of everyday life.") + '</p>');
  const css = ':root{--cream:' + value("page_background", "#f8f5ef") + ';--ink:' + value("text_colour", "#252525") + ';--coral:' + value("accent_colour", "#e97860") + '} .words-heading{background:' + value("words_heading_background", "#722F42") + '} .words-intro{background:' + value("words_intro_background", "#F3DFE2") + '}';
  html = html.replace("</style>", css + "</style>");
  if (s.hero_image) {
    html = html.replace('<div class="hero-art">', '<div class="hero-art has-uploaded-image" style="background-image:url(\'' + value("hero_image", "") + '\');background-size:cover;background-position:center">');
    html = html.replace(/<div>Curious mind\\.<br>Creative spirit\\.<\\/div>/, '');
  }
  return html;
}

if (!fs.existsSync(postsDir)) process.exit(0);
const posts=fs.readdirSync(postsDir).filter(f=>f.endsWith(".md")).map(parse).filter(Boolean).sort((a,b)=>new Date(b.date)-new Date(a.date));
let home=fs.readFileSync("index.html","utf8");
home = applySettings(home, readSettings());
const css='.post-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:35px}.post-card{background:#fffdf9;padding:24px;border:1px solid #e7e1d8;display:flex;flex-direction:column;min-height:220px}.post-card img{width:100%;height:180px;object-fit:cover;margin-bottom:18px}.post-category,.post-date{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#777}.post-card h3{font:normal 27px/1.15 Georgia,serif;margin:12px 0}.post-card h3 a,.post-read{color:inherit;text-decoration:none}.post-read{font-size:12px;text-transform:uppercase;letter-spacing:1px;margin-top:auto;padding-top:20px}.empty-posts{color:#777;font-size:14px;margin-top:25px}@media(max-width:750px){.post-grid{grid-template-columns:1fr}}';
home=home.replace("</style>",css+"</style>");
for(const c of [{id:"style",name:"Style & Fashion"},{id:"words",name:"Words & Thoughts"},{id:"life",name:"Life & Beyond"}]){
 const chosen=posts.filter(p=>p.category===c.name).slice(0,3);
 const html=chosen.length?'<div class="post-grid">'+chosen.map(card).join("")+'</div>':'<p class="empty-posts">New stories coming soon.</p>';
 const re=new RegExp('(<section(?=[^>]*\\bid="'+c.id+'")[\\s\\S]*?)(</section>)');
 if(re.test(home))home=home.replace(re,(_,a,b)=>a+html+b);
}
fs.writeFileSync("index.html",home);
fs.mkdirSync(postsOut,{recursive:true});
for(const p of posts){const dir=path.join(postsOut,p.slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,"index.html"),page(p));}
console.log("Built homepage and "+posts.length+" article page(s).");
