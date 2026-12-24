/* PDF.js tabanlı basit etkileşimli kitap editörü */
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const $ = id => document.getElementById(id);
const canvas = $("pdfCanvas"), ctx = canvas.getContext("2d");
const overlay = $("overlay"), stage = $("stage");
let pdf = null, pageNum = 1, pageCount = 0, scale = 1.35;
let areas = [], selected = -1, drawing = false, start = null, draft = null;
let studentMode = false, zoomedArea = -1, savedView = null;

function status(msg){ $("status").textContent = msg; }
function updatePageInfo(){ $("pageInfo").textContent = `Sayfa: ${pdf ? pageNum : "-"} / ${pdf ? pageCount : "-"}`; }
async function renderPage(){
  if(!pdf) return;
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({scale});
  canvas.width = viewport.width; canvas.height = viewport.height;
  overlay.style.width = viewport.width+"px"; overlay.style.height = viewport.height+"px";
  stage.style.width = viewport.width+"px";
  await page.render({canvasContext:ctx, viewport}).promise;
  drawAreas(); updatePageInfo();
}
function drawAreas(){
  overlay.innerHTML = "";
  areas.forEach((a,i)=>{
    if(a.page !== pageNum) return;
    const el = document.createElement("div");
    el.className = "hotspot"+(i===selected && !studentMode ? " selected":"")+(studentMode ? " student":"");
    el.style.left=(a.x*100)+"%"; el.style.top=(a.y*100)+"%";
    el.style.width=(a.w*100)+"%"; el.style.height=(a.h*100)+"%";
    const tag=document.createElement("span");
    tag.textContent = ({zoom:"Büyüt",video:"Video",audio:"Ses",activity:"Etkinlik",link:"Bağlantı"})[a.kind] || a.kind;
    el.appendChild(tag);
    if(studentMode){
      el.addEventListener("dblclick",e=>{e.preventDefault(); activateArea(i);});
      el.addEventListener("click",e=>e.stopPropagation());
    }else{
      el.addEventListener("click",e=>{e.stopPropagation();selected=i;drawAreas();});
    }
    overlay.appendChild(el);
  });
}
function pos(e){
  const r=overlay.getBoundingClientRect();
  return {x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),
          y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};
}
overlay.addEventListener("pointerdown",e=>{
  if(!pdf || studentMode) return;
  const p=pos(e); drawing=true; start=p;
  draft=document.createElement("div"); draft.className="hotspot";
  draft.style.left=(p.x*100)+"%";draft.style.top=(p.y*100)+"%";
  overlay.appendChild(draft); overlay.setPointerCapture(e.pointerId);
});
overlay.addEventListener("pointermove",e=>{
  if(!drawing || !draft) return;
  const p=pos(e), x=Math.min(start.x,p.x), y=Math.min(start.y,p.y);
  draft.style.left=(x*100)+"%";draft.style.top=(y*100)+"%";
  draft.style.width=(Math.abs(p.x-start.x)*100)+"%";
  draft.style.height=(Math.abs(p.y-start.y)*100)+"%";
});
overlay.addEventListener("pointerup",e=>{
  if(!drawing) return;
  drawing=false;
  const p=pos(e), x=Math.min(start.x,p.x), y=Math.min(start.y,p.y);
  const w=Math.abs(p.x-start.x), h=Math.abs(p.y-start.y);
  if(draft) draft.remove(); draft=null;
  if(w<0.012 || h<0.012){status("Alan çok küçük. Daha büyük bir dikdörtgen çizin.");return;}
  const kind=$("kind").value, target=$("target").value.trim();
  if(["video","audio","activity","link"].includes(kind) && !target){
    status("Bu alan türü için önce bağlantı adresi girin.");return;
  }
  areas.push({page:pageNum,x,y,w,h,kind,target});
  selected=areas.length-1; drawAreas(); status("Alan eklendi.");
});
async function loadPdf(file){
  const data=await file.arrayBuffer();
  pdf=await pdfjsLib.getDocument({data}).promise;
  pageNum=1;pageCount=pdf.numPages;areas=[];selected=-1;zoomedArea=-1;
  await renderPage();status("PDF yüklendi. Alan çizmeye başlayabilirsiniz.");
}
$("pdfFile").addEventListener("change",e=>{const f=e.target.files[0];if(f)loadPdf(f).catch(err=>status("PDF açılamadı: "+err.message));});
$("prev").onclick=async()=>{if(pdf&&pageNum>1){pageNum--;await renderPage();}};
$("next").onclick=async()=>{if(pdf&&pageNum<pageCount){pageNum++;await renderPage();}};
$("delete").onclick=()=>{if(selected>=0){areas.splice(selected,1);selected=-1;drawAreas();status("Alan silindi.");}};
$("save").onclick=()=>{
  if(!pdf){status("Önce PDF yükleyin.");return;}
  const blob=new Blob([JSON.stringify({version:1,areas},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="etkilesimler.json";a.click();URL.revokeObjectURL(a.href);
  status("Etkileşimler JSON olarak indirildi.");
};
$("jsonFile").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  try{const data=JSON.parse(await f.text());areas=Array.isArray(data.areas)?data.areas:[];selected=-1;drawAreas();status("Etkileşimler yüklendi.");}
  catch(err){status("JSON okunamadı: "+err.message);}
});
$("clearZoom").onclick=()=>{zoomedArea=-1;stage.style.transform="";stage.style.transformOrigin="center center";stage.classList.remove("zoomed");};
function activateArea(i){
  const a=areas[i]; if(!a)return;
  if(a.kind==="zoom"){
    if(zoomedArea===i){zoomedArea=-1;stage.style.transform="";stage.classList.remove("zoomed");}
    else{
      zoomedArea=i;stage.classList.add("zoomed");
      // Sayfa ölçeğini büyütmeden seçili alanı merkeze alıp büyüt.
      const cx=(a.x+a.w/2)*100, cy=(a.y+a.h/2)*100;
      stage.style.transformOrigin=`${cx}% ${cy}%`;
      const factor=Math.min(3.2,Math.max(1.8,0.55/Math.max(a.w,a.h)));
      stage.style.transform=`scale(${factor})`;
    }
    return;
  }
  if(a.target){
    if(a.kind==="audio"){
      const audio=new Audio(a.target);audio.controls=true;audio.play().catch(()=>window.open(a.target,"_blank","noopener"));
    }else window.open(a.target,"_blank","noopener");
  }
}
$("help").textContent += " Öğrenci görünümünü açmak için sayfanın altındaki düğmeyi kullanın.";
const modeBtn=document.createElement("button");modeBtn.textContent="Öğrenci görünümü";
modeBtn.onclick=()=>{studentMode=!studentMode;selected=-1;modeBtn.textContent=studentMode?"Düzenleme görünümü":"Öğrenci görünümü";$("kind").disabled=studentMode;$("target").disabled=studentMode;drawAreas();status(studentMode?"Öğrenci görünümü: alanlara çift tıklayın.":"Düzenleme görünümü: alan çizebilirsiniz.");};
$("prev").parentElement.appendChild(modeBtn);
updatePageInfo();
