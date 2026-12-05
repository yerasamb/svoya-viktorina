// Рисует картинки-вывески для категории «Язык и слова» из data/lang.txt в img/lang/NN.webp.
// Нужно: Chrome, ImageMagick (convert) и пакеты npm:
//   npm i playwright-core @fontsource/noto-sans @fontsource/noto-sans-arabic @fontsource/noto-nastaliq-urdu \
//     @fontsource/noto-sans-hebrew @fontsource/noto-sans-devanagari @fontsource/noto-sans-bengali \
//     @fontsource/noto-sans-gurmukhi @fontsource/noto-sans-gujarati @fontsource/noto-sans-tamil \
//     @fontsource/noto-sans-telugu @fontsource/noto-sans-malayalam @fontsource/noto-sans-sinhala \
//     @fontsource/noto-sans-thai @fontsource/noto-sans-khmer @fontsource/noto-sans-myanmar \
//     @fontsource/noto-serif-tibetan @fontsource/noto-sans-ethiopic @fontsource/noto-sans-georgian \
//     @fontsource/noto-sans-armenian
// Для иероглифов нужны системные шрифты Noto Sans CJK.
// Запуск из корня репозитория: NODE_PATH=путь/к/node_modules CHROME=/usr/bin/google-chrome node data/lang_render.js
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const {chromium}=require("playwright-core");

const FONT={ar:"Noto Sans Arabic",fa:"Noto Sans Arabic",ur:"Noto Nastaliq Urdu",he:"Noto Sans Hebrew",hi:"Noto Sans Devanagari",
  bn:"Noto Sans Bengali",pa:"Noto Sans Gurmukhi",gu:"Noto Sans Gujarati",ta:"Noto Sans Tamil",te:"Noto Sans Telugu",
  ml:"Noto Sans Malayalam",si:"Noto Sans Sinhala",th:"Noto Sans Thai",km:"Noto Sans Khmer",my:"Noto Sans Myanmar",
  bo:"Noto Serif Tibetan",am:"Noto Sans Ethiopic",ka:"Noto Sans Georgian",hy:"Noto Sans Armenian",
  zh:"Noto Sans CJK SC","zh-Hant":"Noto Sans CJK TC",ja:"Noto Sans CJK JP",ko:"Noto Sans CJK KR"};
const RTL=new Set(["ar","fa","ur","he"]);
const PKGS=["noto-sans","noto-sans-arabic","noto-nastaliq-urdu","noto-sans-hebrew","noto-sans-devanagari","noto-sans-bengali",
  "noto-sans-gurmukhi","noto-sans-gujarati","noto-sans-tamil","noto-sans-telugu","noto-sans-malayalam","noto-sans-sinhala",
  "noto-sans-thai","noto-sans-khmer","noto-sans-myanmar","noto-serif-tibetan","noto-sans-ethiopic","noto-sans-georgian","noto-sans-armenian"];
const css=PKGS.map(p=>{const d=path.dirname(require.resolve("@fontsource/"+p+"/700.css"));
  return ["400.css","700.css"].map(f=>'<link rel="stylesheet" href="file://'+path.join(d,f)+'">').join("")}).join("");

// Стены, на которых висят таблички
const WALLS=[
  "background:#9a4a32;background-image:repeating-linear-gradient(0deg,transparent 0 30px,#d8c8b0 30px 33px),repeating-linear-gradient(90deg,transparent 0 62px,#d8c8b0 62px 65px)",
  "background:radial-gradient(circle at 30% 20%,#b9b9b4,#8f908c 70%)",
  "background:linear-gradient(180deg,#e9dcc3,#cdbd9e)",
  "background:linear-gradient(180deg,#6fa8dc 0%,#a9cdee 70%,#7c8b6a 70%,#5d6b4f 100%)",
  "background:repeating-linear-gradient(90deg,#7a5634 0 46px,#6b4a2c 46px 92px)",
  "background:radial-gradient(circle at 50% 30%,#4a4f57,#24272c 75%)",
];
// Таблички: фон, цвет текста, рамка
const SIGNS=[
  {bg:"#1f4e9c",fg:"#fff",bd:"4px solid #fff",r:"10px"},          // уличный указатель
  {bg:"#0d6b3c",fg:"#fff",bd:"4px solid #fff",r:"14px"},          // дорожный знак
  {bg:"#151515",fg:"#e8b65a",bd:"3px solid #e8b65a",r:"4px"},     // вывеска магазина
  {bg:"#f3c316",fg:"#111",bd:"6px solid #111",r:"8px"},           // предупреждение
  {bg:"#fafafa",fg:"#c8102e",bd:"6px solid #c8102e",r:"10px"},    // белая табличка с красной рамкой
  {bg:"#6b3a1e",fg:"#fff",bd:"4px solid #f2e3c6",r:"12px"},       // коричневый туристический знак
  {bg:"#0e1430",fg:"#ff5fb4",bd:"3px solid #ff5fb4",r:"18px",glow:1}, // неоновая вывеска
];

function page(it,i){
  const w=WALLS[i%WALLS.length],s=SIGNS[(i*3+Math.floor(i/7))%SIGNS.length];
  const font=FONT[it.code]||"Noto Sans";
  const glow=s.glow?"text-shadow:0 0 6px "+s.fg+",0 0 18px "+s.fg+";box-shadow:0 0 18px "+s.fg+",inset 0 0 14px rgba(255,95,180,.35),0 14px 28px rgba(0,0,0,.5);":"box-shadow:0 14px 28px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.15);";
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${css}<style>
html,body{margin:0;width:640px;height:360px;overflow:hidden}
body{${w};display:flex;align-items:center;justify-content:center}
.sign{position:relative;max-width:560px;padding:26px 40px;background:${s.bg};color:${s.fg};border:${s.bd};border-radius:${s.r};outline:6px solid ${s.bg};${glow}}
.sign i{position:absolute;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#eee,#777)}
.t{font-family:"${font}","Noto Sans",sans-serif;font-weight:700;white-space:nowrap;line-height:1.35;text-align:center;letter-spacing:${/^[A-Z ]+$/.test(it.text)?".04em":"0"}}
</style></head><body><div class="sign">${s.glow?"":'<i style="top:8px;left:8px"></i><i style="top:8px;right:8px"></i><i style="bottom:8px;left:8px"></i><i style="bottom:8px;right:8px"></i>'}
<div class="t" lang="${it.code}" dir="${RTL.has(it.code)?"rtl":"ltr"}">${it.text}</div></div></body></html>`;
}

(async()=>{
  const rows=fs.readFileSync("data/lang.txt","utf8").split("\n").filter(l=>l.trim()&&!l.startsWith("#"));
  const items=rows.map(l=>{const [lv,code,text]=l.split("|");return {lv,code,text}});
  fs.mkdirSync("img/lang",{recursive:true});
  const tmp=fs.mkdtempSync("/tmp/langsign-");
  const br=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome"});
  const pg=await br.newPage({viewport:{width:640,height:360},deviceScaleFactor:2});
  for(let i=0;i<items.length;i++){
    const f=path.join(tmp,"p.html");fs.writeFileSync(f,page(items[i],i));
    await pg.goto("file://"+f);
    // сначала догрузить нужный шрифт, потом подогнать размер текста под табличку
    await pg.evaluate(async()=>{const t=document.querySelector(".t"),cs=getComputedStyle(t);
      await document.fonts.load("700 92px "+cs.fontFamily,t.textContent);await document.fonts.ready;
      const fit=()=>{let fs=92;t.style.fontSize=fs+"px";
        while(fs>24&&(t.scrollWidth>480||t.offsetHeight>210)){fs-=2;t.style.fontSize=fs+"px"}return fs};
      // длинную фразу из нескольких слов переносим на две строки, чтобы буквы были крупнее
      if(fit()<64&&/\s/.test(t.textContent.trim())){t.style.whiteSpace="normal";t.style.maxWidth="480px";t.style.textWrap="balance";fit()}});
    await pg.waitForTimeout(60);
    const png=path.join(tmp,"s.png");await pg.screenshot({path:png});
    const out="img/lang/"+String(i+1).padStart(2,"0")+".webp";
    execFileSync("convert",[png,"-quality","82",out]);
  }
  await br.close();
  console.log("rendered",items.length);
})();
