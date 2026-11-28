
(() => {
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(opened));
      menu.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
    }));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        nav.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
      }
    });
  }

  const revealTargets = document.querySelectorAll(
    ".hero-copy,.hero-visual,.section-tag,.split-heading,.image-band,.service-card,.feature-copy,.feature-photo,.principle-grid article,.service-index,.service-detail-row,.timeline article,.tech-row,.industry-card,.contact-info,.contact-form,.cta-inner"
  );
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12, rootMargin: "0px 0px -35px 0px"});
    revealTargets.forEach(el => { el.classList.add("reveal"); observer.observe(el); });
  } else {
    revealTargets.forEach(el => el.classList.add("visible"));
  }

  const backTop = document.querySelector(".back-top");
  if (backTop) {
    const update = () => backTop.classList.toggle("show", window.scrollY > 500);
    window.addEventListener("scroll", update, {passive:true});
    update();
  }

  const form = document.querySelector("#contactForm");
  if (form) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const status = form.querySelector(".form-status");
      const submit = form.querySelector("[type=submit]");
      const payload = Object.fromEntries(new FormData(form).entries());
      const endpoint = window.VVTECH_CONTACT_API || form.dataset.endpoint || "";
      if (!endpoint) {
        const subject = encodeURIComponent(`Project enquiry: ${payload.service || "General enquiry"}`);
        const body = encodeURIComponent(`Name: ${payload.name}\nCustomer email: ${payload.email}\nContact number: ${payload.phone || "Not provided"}\nCompany: ${payload.company || "Not provided"}\nArea of interest: ${payload.service || "Not specified"}\n\nEnquiry:\n${payload.message}`);
        if (status) status.textContent = "Your email app will open with VVTech as the recipient and your address copied. To send from info@vvtechsys.com, choose that account in your email app.";
        window.location.href = `mailto:info@vvtechsys.com?cc=${encodeURIComponent(payload.email)}&subject=${subject}&body=${body}`;
        return;
      }
      if (status) status.textContent = "Sending your enquiry securely…";
      if (submit) { submit.disabled = true; submit.setAttribute("aria-busy", "true"); }
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {"Content-Type":"application/json", "Accept":"application/json"},
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "We could not send your enquiry right now.");
        form.reset();
        if (status) status.textContent = "Thank you. Your enquiry has been sent to VVTech from info@vvtechsys.com, with a copy to your email.";
      } catch (error) {
        if (status) status.textContent = `${error.message} Please email info@vvtechsys.com or call +91 76608 45999.`;
      } finally {
        if (submit) { submit.disabled = false; submit.removeAttribute("aria-busy"); }
      }
    });
  }

  // Gentle pointer depth on large screens; disabled for touch and reduced-motion users.
  const hero = document.querySelector(".hero-home");
  const visual = document.querySelector(".visual-frame");
  if (hero && visual && matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) {
    hero.addEventListener("pointermove", e => {
      const rect = hero.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - .5;
      const dy = (e.clientY - rect.top) / rect.height - .5;
      visual.style.transform = `perspective(1000px) rotateY(${-5 + dx * 2}deg) translate3d(${dx * 5}px,${dy * 5}px,0)`;
    });
    hero.addEventListener("pointerleave", () => visual.style.transform = "perspective(1000px) rotateY(-5deg)");
  }
})();


// VVTech signature ribbon: animated pixel displacement + perspective + travelling specular waves.
// This animates the original transparent ribbon artwork itself, not a static logo overlay.
(() => {
  const canvases = [...document.querySelectorAll(".ribbon-canvas")];
  if (!canvases.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvases.forEach(canvas => {
    const image = new Image();
    image.src = canvas.dataset.logoSrc;
    image.onload = () => {
      const ctx = canvas.getContext("2d", {alpha:true});
      const off = document.createElement("canvas");
      const octx = off.getContext("2d", {alpha:true});
      const baseW = 720, baseH = Math.round(baseW * image.height / image.width);
      off.width = baseW; off.height = baseH;
      octx.drawImage(image, 0, 0, baseW, baseH);

      // Use enough horizontal bands to create an obvious travelling liquid deformation.
      const bands = 88;
      const bandH = baseH / bands;
      let raf = 0, last = 0, elapsed = Math.random() * 4;
      const render = now => {
        if (document.hidden) { raf = requestAnimationFrame(render); return; }
        if (now - last < 28) { raf = requestAnimationFrame(render); return; }
        last = now;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) { raf = requestAnimationFrame(render); return; }
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.clearRect(0,0,w,h);
        elapsed += reduceMotion ? 0 : .045;
        const t = elapsed;
        const scaleX = w / baseW, scaleY = h / baseH;

        // Soft depth shadow below the ribbon.
        ctx.save();
        ctx.filter = `blur(${Math.max(2, w*.035)}px)`;
        ctx.globalAlpha = .22;
        ctx.drawImage(off, w*.025, h*.105, w*.95, h*.9);
        ctx.restore();

        for (let i=0; i<bands; i++) {
          const y = i * bandH;
          const mid = (i + .5) / bands;
          const waveA = Math.sin(mid * Math.PI * 2.15 - t * 1.65);
          const waveB = Math.sin(mid * Math.PI * 4.6 + t * 1.05);
          const xShift = reduceMotion ? 0 : (waveA * 8.5 + waveB * 2.7) * scaleX;
          const perspective = 1 + (reduceMotion ? 0 : Math.cos(mid * Math.PI * 2 + t*.72) * .013);
          const yJitter = reduceMotion ? 0 : Math.sin(mid * 8 + t*1.7) * .55 * scaleY;
          ctx.drawImage(off, 0, y, baseW, bandH + 1,
            xShift + (w - w*perspective)/2, y*scaleY + yJitter, w*perspective, bandH*scaleY + 1);
        }

        // A travelling multi-band reflection clipped to the ribbon alpha.
        if (!reduceMotion) {
          const shine = document.createElement("canvas");
          // Reuse a per-canvas scratch surface to keep animation light.
          let shineCtx = canvas._shineCtx;
          if (!shineCtx) {
            canvas._shineCanvas = document.createElement("canvas");
            canvas._shineCanvas.width = w; canvas._shineCanvas.height = h;
            shineCtx = canvas._shineCtx = canvas._shineCanvas.getContext("2d");
          }
          const shineCanvas = canvas._shineCanvas;
          if (shineCanvas.width !== w || shineCanvas.height !== h) {
            shineCanvas.width=w; shineCanvas.height=h;
          }
          shineCtx.clearRect(0,0,w,h);
          const pos = ((t * .22) % 1.7 - .35) * w;
          const grad = shineCtx.createLinearGradient(pos-w*.18,0,pos+w*.18,h);
          grad.addColorStop(0,"rgba(255,255,255,0)");
          grad.addColorStop(.38,"rgba(93,245,255,.08)");
          grad.addColorStop(.49,"rgba(255,255,255,.72)");
          grad.addColorStop(.56,"rgba(0,210,255,.22)");
          grad.addColorStop(1,"rgba(255,255,255,0)");
          shineCtx.fillStyle=grad; shineCtx.fillRect(0,0,w,h);
          shineCtx.globalCompositeOperation="destination-in";
          shineCtx.drawImage(canvas,0,0,w,h);
          shineCtx.globalCompositeOperation="source-over";
          ctx.save(); ctx.globalCompositeOperation="screen"; ctx.globalAlpha=.78;
          ctx.drawImage(shineCanvas,0,0); ctx.restore();

          // Fine luminous edge creates a glass/ribbon depth cue.
          ctx.save(); ctx.globalCompositeOperation="screen"; ctx.globalAlpha=.13;
          ctx.filter="blur(1.2px)";
          ctx.drawImage(canvas,0,-1,w,h);
          ctx.restore();
        }
        raf = requestAnimationFrame(render);
      };
      raf = requestAnimationFrame(render);
      canvas._vvStop = () => cancelAnimationFrame(raf);
    };
    image.onerror = () => {
      const fallback=document.createElement("img");
      fallback.src=canvas.dataset.logoSrc; fallback.alt="VVTech ribbon";
      fallback.style.cssText="width:100%;height:100%;object-fit:contain";
      canvas.replaceWith(fallback);
    };
  });
})();

// Render the VVTech wordmark with the same flowing ribbon distortion and moving light as the logo.
(() => {
  const canvases = [...document.querySelectorAll(".wordmark-canvas")];
  if (!canvases.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvases.forEach(canvas => {
    const parent = canvas.closest(".brand-wordmark");
    const fallback = parent?.querySelector(".wordmark-fallback");
    const source = document.createElement("canvas");
    source.width = 600; source.height = 190;
    const base = source.getContext("2d", {alpha:true});
    if (!base) return;
    base.textBaseline = "alphabetic";
    const wordGradient = base.createLinearGradient(8, 0, 480, 0);
    [[0,"#d5ff77"],[.28,"#56e0a2"],[.66,"#43d7ee"],[1,"#94c9ff"]].forEach(([at,color]) => wordGradient.addColorStop(at,color));
    const drawRaisedText = (text, x, baseline, font, faceGradient, depth) => {
      base.font = font;
      base.shadowColor = "rgba(0,10,25,.42)"; base.shadowBlur = 10; base.shadowOffsetY = 4;
      for (let step = depth; step >= 1; step--) {
        base.fillStyle = step > depth * .55 ? "#07536e" : "#087c91";
        base.fillText(text, x + step * 1.25, baseline + step * 1.15);
      }
      base.shadowBlur = 0; base.shadowOffsetY = 0;
      base.fillStyle = faceGradient; base.fillText(text, x, baseline);
      base.lineWidth = 1.6; base.strokeStyle = "rgba(241,255,255,.72)";
      base.strokeText(text, x, baseline);
    };
    drawRaisedText("VVTech", 8, 91, "800 96px Sora, sans-serif", wordGradient, 6);
    const wordWidth = base.measureText("VVTech").width;
    const rule = base.createLinearGradient(8, 0, 8 + wordWidth * .62, 0);
    rule.addColorStop(0,"#d5ff77"); rule.addColorStop(1,"#43d7ee");
    base.shadowColor = "rgba(24,218,236,.62)"; base.shadowBlur = 9;
    base.fillStyle = rule; base.fillRect(10, 101, wordWidth * .62, 3);
    const solutionGradient = base.createLinearGradient(10, 0, 405, 0);
    [[0,"#ffffff"],[.52,"#c9faff"],[1,"#80d8eb"]].forEach(([at,color]) => solutionGradient.addColorStop(at,color));
    drawRaisedText("Solutions", 11, 176, "700 66px Sora, sans-serif", solutionGradient, 4);

    const ctx = canvas.getContext("2d", {alpha:true});
    if (!ctx) return;
    const bands = 80, bandH = source.height / bands;
    let last = 0, time = Math.random() * 5, raf = 0;
    const render = now => {
      if (document.hidden || now - last < 30) { raf = requestAnimationFrame(render); return; }
      last = now;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) { raf = requestAnimationFrame(render); return; }
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      if (!reduceMotion) time += .045;
      const sx = w / source.width, sy = h / source.height;
      for (let i = 0; i < bands; i++) {
        const y = i * bandH, mid = (i + .5) / bands;
        const wave = reduceMotion ? 0 : Math.sin(mid * Math.PI * 2.1 - time * 1.6) * 7 + Math.sin(mid * Math.PI * 4.4 + time) * 2;
        const depth = reduceMotion ? 1 : 1 + Math.cos(mid * Math.PI * 2 + time * .7) * .012;
        ctx.drawImage(source, 0, y, source.width, bandH + 1, wave * sx + (w - w * depth) / 2, y * sy, w * depth, bandH * sy + 1);
      }
      if (!reduceMotion) {
        let shine = canvas._shine;
        if (!shine) { shine = canvas._shine = document.createElement("canvas"); canvas._shineCtx = shine.getContext("2d"); }
        if (shine.width !== w || shine.height !== h) { shine.width = w; shine.height = h; }
        const shineCtx = canvas._shineCtx;
        shineCtx.clearRect(0, 0, w, h);
        const pos = ((time * .22) % 1.7 - .35) * w;
        const grad = shineCtx.createLinearGradient(pos - w * .18, 0, pos + w * .18, h);
        grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(.42, "rgba(151,239,250,.22)");
        grad.addColorStop(.5, "rgba(255,255,255,.9)"); grad.addColorStop(.57, "rgba(66,218,236,.38)"); grad.addColorStop(1, "rgba(255,255,255,0)");
        shineCtx.fillStyle = grad; shineCtx.fillRect(0, 0, w, h);
        shineCtx.globalCompositeOperation = "destination-in"; shineCtx.drawImage(canvas, 0, 0); shineCtx.globalCompositeOperation = "source-over";
        ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = .82; ctx.drawImage(shine, 0, 0); ctx.restore();
      }
      if (fallback) { fallback.hidden = true; parent.classList.add("wordmark-ready"); }
      if (!reduceMotion) raf = requestAnimationFrame(render);
    };
    const start = () => { raf = requestAnimationFrame(render); };
    if (document.fonts?.ready) document.fonts.ready.then(start); else start();
    canvas._vvStop = () => cancelAnimationFrame(raf);
  });
})();









/* Cursor-driven ripple overlay, shared by the home hero and selected page heroes. */
(() => {
  if(!matchMedia("(prefers-reduced-motion:no-preference)").matches)return;
  document.querySelectorAll(".hero-cinematic, .water-hover-hero").forEach(hero=>{
    const canvas=hero.querySelector(".hero-water-rings");
    if(!canvas)return;
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return;
    const ripples=[];
    let raf=0,lastPoint=null,lastStamp=0;
    const size=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.25);canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);};
    const draw=now=>{
      raf=0;const rect=canvas.getBoundingClientRect();ctx.clearRect(0,0,rect.width,rect.height);
      for(let i=ripples.length-1;i>=0;i--){const ripple=ripples[i],age=(now-ripple.time)/1900;if(age>=1){ripples.splice(i,1);continue;}
        const x=ripple.x*rect.width,y=ripple.y*rect.height,fade=Math.pow(1-age,1.35);
        for(let band=0;band<3;band++){
          const progress=age*1.35-band*.20;if(progress<=0||progress>=1)continue;
          const radius=13+progress*235,alpha=Math.sin(progress*Math.PI)*fade*(.34-band*.055);
          ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=2.6-progress*1.3;ctx.shadowColor="rgba(70,229,239,.9)";ctx.shadowBlur=18;
          const colors=ctx.createLinearGradient(x-radius,y-radius*.55,x+radius,y+radius*.6);colors.addColorStop(0,"rgba(55,207,225,0)");colors.addColorStop(.27,"rgba(76,225,235,.72)");colors.addColorStop(.48,"rgba(236,255,255,.94)");colors.addColorStop(.7,"rgba(73,213,227,.7)");colors.addColorStop(1,"rgba(48,186,211,0)");ctx.strokeStyle=colors;
          ctx.beginPath();for(let p=0;p<=72;p++){const angle=p/72*Math.PI*2,wave=1+Math.sin(angle*4+age*12+band)*.025+Math.sin(angle*7-age*10)*.012,px=x+Math.cos(angle)*radius*1.23*wave,py=y+Math.sin(angle)*radius*.7*wave;if(p===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.stroke();ctx.restore();
        }
      }
      if(ripples.length)raf=requestAnimationFrame(draw);
    };
    const move=(event,force=false)=>{
      const rect=canvas.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)return;
      const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height,now=performance.now();
      hero.style.setProperty("--pointer-x",`${Math.max(0,Math.min(100,x*100))}%`);hero.style.setProperty("--pointer-y",`${Math.max(0,Math.min(100,y*100))}%`);
      if(force||!lastPoint||Math.hypot(x-lastPoint.x,y-lastPoint.y)>.012||now-lastStamp>110){ripples.unshift({x,y,time:now});if(ripples.length>7)ripples.length=7;lastPoint={x,y};lastStamp=now;if(!raf)raf=requestAnimationFrame(draw);}
    };
    hero.addEventListener("pointerdown",event=>move(event,true),{passive:true});
    hero.addEventListener("pointermove",event=>move(event),{passive:true});
    hero.addEventListener("pointerleave",()=>{lastPoint=null;hero.style.setProperty("--pointer-x","72%");hero.style.setProperty("--pointer-y","48%");},{passive:true});
    window.addEventListener("resize",size,{passive:true});size();
  });
})();




