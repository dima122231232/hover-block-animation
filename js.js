(() => {
    const TARGET = ".lm-hover";
    const DEFAULT_TEXT = "learn more";
    const OFFSET_X = 50, OFFSET_Y = 50;
    const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_@!#$%^&-";
    const dur_firstText = .22, 
    dur_mainText = .22, 
    delayText = .15;

    
    const rand = () => CHARS[(Math.random() * CHARS.length) | 0];
    const build = (t,r,s,p) => t.split("").map((c,i)=>c===" "?"&nbsp;":i<r?`<span class="lm-r">${c}</span>`:i<s?`<span class="lm-s">${p[i]}</span>`:`<span class="lm-s">&nbsp;</span>`).join("");

    const init = () => {
        const items = document.querySelectorAll(TARGET);
        const label = document.querySelector(".lm-float");
        if(!items.length || !label) return;

        const pill = label.querySelector(".lm-pill"),
              left = label.querySelector(".lm-left"),
              sizer = label.querySelector(".lm-sizer"),
              text = label.querySelector(".lm-text");

        gsap.set(pill,{autoAlpha:0});
        gsap.set(left,{clipPath:"polygon(0 0,0 0,0 0,0 0)",opacity:0});
        gsap.set(label,{x:-9999,y:-9999});
        gsap.set(text,{autoAlpha:0});

        const setX = gsap.quickTo(label,"x",{duration:.18,ease:"power3.out"});
        const setY = gsap.quickTo(label,"y",{duration:.18,ease:"power3.out"});

        let active=null, tween=null;
        const pool = [];

        const scrambleTo = (t) => {
            tween&&tween.kill();
            pool.length=t.length;
            pool.fill(" ");
            const o={r:0,s:0};
            tween = gsap.timeline()
                .to(o,{s:t.length,duration:dur_firstText,ease:"none",onUpdate:()=>{for(let i=0;i<t.length;i++)if(i<o.s)pool[i]=rand();text.innerHTML=build(t,o.r|0,o.s|0,pool)}})
                .to(o,{r:t.length,duration:dur_mainText,ease:"none",onUpdate:()=>{for(let i=o.r|0;i<o.s|0;i++)pool[i]=rand();text.innerHTML=build(t,o.r|0,o.s|0,pool)}},delayText);
        };

        const show = (el,e) => {
            active = el;
            const t = ((el.dataset.lm||DEFAULT_TEXT).trim().toUpperCase());
            sizer.textContent = t;
            text.innerHTML = build(t,0,0,pool);
            gsap.set(text,{autoAlpha:0});
            gsap.set(label,{x:e.clientX+OFFSET_X,y:e.clientY+OFFSET_Y});
            gsap.killTweensOf([left,pill,text]);
            tween&&tween.kill();
            gsap.set(left,{clipPath:"polygon(0 0,0 0,0 0,0 0)",opacity:0});
            gsap.set(pill,{autoAlpha:0});
            gsap.to(left,{clipPath:"polygon(0 0,100% 0,100% 100%,0 100%)",opacity:1,duration:.38,ease:"none"});
            gsap.to(pill,{autoAlpha:1,duration:.15,ease:"none",delay:.38,onComplete:()=>{if(active!==el)return;gsap.set(text,{autoAlpha:1});scrambleTo(t)}});
        };

        const hide = () => {
            active=null;
            tween&&tween.kill();
            gsap.killTweensOf([left,pill,text]);
            gsap.to(pill,{autoAlpha:0,duration:.12,ease:"none"});
            gsap.to(text,{autoAlpha:0,duration:.08,ease:"none"});
            gsap.to(left,{clipPath:"polygon(0 0,0 0,0 0,0 0)",opacity:0,duration:.12,ease:"none",onComplete:()=>gsap.set(label,{x:-9999,y:-9999})});
        };

        const move = (e) => {if(!active)return; setX(e.clientX+OFFSET_X); setY(e.clientY+OFFSET_Y);};

        items.forEach(el=>{
            el.addEventListener("mouseenter",e=>show(el,e));
            el.addEventListener("mousemove",move);
            el.addEventListener("mouseleave",hide);
        });
    };

    requestAnimationFrame(init);
})();
